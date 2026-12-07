import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { admin, emailOTP, twoFactor } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { createAuthEndpoint } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { createHMAC } from "@better-auth/utils/hmac";
import { z } from "zod";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { Types } from "mongoose";
import { connectDB } from "./db.js";
import User from "./backend/models/userModel.js";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "./backend/utils/emailService.js";

let authInstance;

const adminEmail = (process.env.INITIAL_ADMIN_EMAIL || "").trim().toLowerCase();

async function syncLegacyProfile(user) {
  if (!user?.id || !user.email) return;

  const [firstName = "", ...lastNameParts] = String(
    user.firstName || user.name || ""
  ).trim().split(/\s+/);
  const lastName = user.lastName || lastNameParts.join(" ");

  // The Better Auth user ID is generated as a Mongo ObjectId string so existing
  // orders can continue to reference the same Mongoose User document.
  await User.collection.updateOne(
    { _id: new Types.ObjectId(user.id) },
    {
      $set: {
        email: user.email.toLowerCase(),
        firstName: firstName || "User",
        lastName: lastName || "Account",
        phone: user.phone || "Not provided",
        profilePicture: user.profilePicture || user.image || "",
        bio: user.bio || "",
        company: user.company || "",
        position: user.position || "",
        website: user.website || "",
        joinDate: new Date(user.createdAt || Date.now()).toISOString(),
        addresses: Array.isArray(user.addresses) ? user.addresses : [],
        isVerified: Boolean(user.emailVerified),
        role: user.role === "admin" ? "admin" : "user",
        updatedAt: new Date(),
      },
      $setOnInsert: {
        password: await bcrypt.hash(randomBytes(32).toString("hex"), 10),
        createdAt: user.createdAt || new Date(),
      },
    },
    { upsert: true }
  );
}

export async function getAuth() {
  if (authInstance) return authInstance;

  await connectDB();
  const database = mongoose.connection.db;

  if (!database) {
    throw new Error("MongoDB connection is not ready for Better Auth.");
  }

  const oauthTwoFactorPlugin = {
    id: "oauth-two-factor-challenge",
    endpoints: {
      activateOAuthTwoFactorChallenge: createAuthEndpoint(
        "/two-factor/oauth-challenge",
        {
          method: "POST",
          body: z.object({ challengeId: z.string().min(1) }),
        },
        async (ctx) => {
          const now = new Date();
          const challenges = database.collection("oauth2faChallenges");
          const pending = await challenges.findOne({
            identifier: ctx.body.challengeId,
            expiresAt: { $gt: now },
            usedAt: { $exists: false },
          });

          if (!pending?.userId) {
            return ctx.json({ success: false, message: "Challenge expired or invalid." });
          }

          const claimed = await challenges.updateOne(
            { _id: pending._id, usedAt: { $exists: false }, expiresAt: { $gt: now } },
            { $set: { usedAt: now } }
          );
          if (claimed.modifiedCount !== 1) {
            return ctx.json({ success: false, message: "Challenge has already been used." });
          }

          // A previously trusted browser may finish Google sign-in without
          // another prompt. Both the signed cookie and its server-side record
          // must be valid and bound to this exact user.
          const trustCookie = ctx.context.createAuthCookie("trust_device", {
            maxAge: 30 * 24 * 60 * 60,
          });
          const trustValue = await ctx.getSignedCookie(
            trustCookie.name,
            ctx.context.secret
          );

          if (trustValue) {
            const [token, trustIdentifier] = trustValue.split("!");
            if (token && trustIdentifier) {
              const expectedToken = await createHMAC("SHA-256", "base64urlnopad").sign(
                ctx.context.secret,
                `${pending.userId}!${trustIdentifier}`
              );
              const trustRecord =
                await ctx.context.internalAdapter.findVerificationValue(trustIdentifier);

              if (
                token === expectedToken &&
                trustRecord?.value === pending.userId &&
                trustRecord.expiresAt > now
              ) {
                const trustedUser = await ctx.context.adapter.findOne({
                  model: "user",
                  where: [{ field: "id", value: pending.userId }],
                });

                if (trustedUser) {
                  const trustedSession =
                    await ctx.context.internalAdapter.createSession(pending.userId);
                  if (trustedSession) {
                    await setSessionCookie(ctx, {
                      session: trustedSession,
                      user: trustedUser,
                    });
                    return ctx.json({ success: true, trusted: true });
                  }
                }
              }
            }
          }

          const maxAge = 10 * 60;
          const expiresAt = pending.expiresAt;
          const identifier = `2fa-${randomBytes(20).toString("hex")}`;
          const challenge = await ctx.context.internalAdapter.createVerificationValue({
            value: pending.userId,
            identifier,
            expiresAt,
          });
          if (!challenge) {
            return ctx.json({ success: false, message: "Unable to initialize verification." });
          }

          const attemptCounter = await ctx.context.internalAdapter.createVerificationValue({
            value: "0",
            identifier: `2fa-attempts-${identifier}`,
            expiresAt,
          });
          if (!attemptCounter) {
            await ctx.context.internalAdapter.deleteVerificationByIdentifier(identifier);
            return ctx.json({ success: false, message: "Unable to initialize verification." });
          }

          const challengeCookie = ctx.context.createAuthCookie("two_factor", { maxAge });
          await ctx.setSignedCookie(
            challengeCookie.name,
            identifier,
            ctx.context.secret,
            challengeCookie.attributes
          );

          return ctx.json({ success: true });
        }
      ),
    },
  };

  const plugins = [
    admin({ defaultRole: "user" }),
    emailOTP({
      overrideDefaultEmailVerification: true,
      sendVerificationOnSignUp: true,
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 5,
      storeOTP: "hashed",
      async sendVerificationOTP({ email, otp, type }) {
        if (type === "forget-password") {
          await sendPasswordResetEmail(email, otp);
          return;
        }
        await sendVerificationEmail(email, otp);
      },
    }),
    twoFactor({
      issuer: "NextCardz",
      allowPasswordless: true,
      twoFactorCookieMaxAge: 10 * 60,
      trustDeviceMaxAge: 30 * 24 * 60 * 60,
      accountLockout: {
        enabled: true,
        maxFailedAttempts: 10,
        durationSeconds: 15 * 60,
      },
      otpOptions: {
        async sendOTP({ user, otp }) {
          await sendVerificationEmail(user.email, otp);
        },
      },
    }),
    nextCookies(),
    oauthTwoFactorPlugin,
  ];

  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const socialProviders =
    googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {};

  authInstance = betterAuth({
    appName: "NextCardz",
    baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(database),
    trustedOrigins: [
      process.env.BETTER_AUTH_URL,
      process.env.NEXT_PUBLIC_APP_URL,
    ].filter(Boolean),
    socialProviders,
    plugins,
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      autoSignIn: false,
      revokeSessionsOnPasswordReset: true,
      password: {
        hash: (password) => bcrypt.hash(password, 12),
        verify: ({ password, hash }) => bcrypt.compare(password, hash),
      },
      customSyntheticUser: ({ coreFields, additionalFields, id }) => ({
        ...coreFields,
        role: "user",
        banned: false,
        banReason: null,
        banExpires: null,
        twoFactorEnabled: false,
        ...additionalFields,
        id,
      }),
    },
    user: {
      // Google OAuth for 2FA-enabled accounts is stopped before Better Auth
      // creates a session. The opaque challenge is completed on /two-factor.
      validateUserInfo: async ({ user, source }) => {
        if (source?.oauth?.providerId !== "google" || !user?.email) return;

        const existingUser = await database.collection("user").findOne(
          { email: user.email.trim().toLowerCase() },
          { projection: { _id: 1, twoFactorEnabled: 1 } }
        );
        if (!existingUser?.twoFactorEnabled) return;

        const challengeCollection = database.collection("oauth2faChallenges");
        const now = new Date();
        await challengeCollection.deleteMany({ expiresAt: { $lte: now } });

        const identifier = `oauth-2fa-${randomBytes(24).toString("hex")}`;
        const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);
        await challengeCollection.insertOne({
          identifier,
          userId: existingUser._id.toString(),
          expiresAt,
          createdAt: new Date(),
        });

        return {
          error: `two_factor_required_${identifier}`,
          errorDescription: "Complete two-factor verification to finish signing in.",
        };
      },
      additionalFields: {
        firstName: { type: "string", required: false, input: true },
        lastName: { type: "string", required: false, input: true },
        phone: { type: "string", required: false, input: true },
        profilePicture: { type: "string", required: false, input: true },
        bio: { type: "string", required: false, input: true },
        company: { type: "string", required: false, input: true },
        position: { type: "string", required: false, input: true },
        website: { type: "string", required: false, input: true },
        addresses: { type: "json", required: false, input: true },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => ({
            data: {
              ...user,
              id: new Types.ObjectId().toString(),
              role:
                adminEmail && user.email?.trim().toLowerCase() === adminEmail
                  ? "admin"
                  : "user",
            },
          }),
          after: async (user) => {
            await syncLegacyProfile(user);
          },
        },
        update: {
          after: async (user) => {
            await syncLegacyProfile(user);
          },
        },
      },
    },
    advanced: {
      cookiePrefix: "nextcardz",
    },
  });

  return authInstance;
}
