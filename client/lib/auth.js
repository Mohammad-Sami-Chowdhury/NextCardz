import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { admin, emailOTP, twoFactor } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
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
      otpOptions: {
        async sendOTP({ user, otp }) {
          await sendVerificationEmail(user.email, otp);
        },
      },
    }),
    nextCookies(),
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
      // Do not let Google OAuth silently bypass an already-enabled 2FA policy.
      // Better Auth's built-in 2FA challenge covers credential sign-ins, not OAuth.
      validateUserInfo: async ({ user, source }) => {
        if (source?.oauth?.providerId !== "google" || !user?.email) return;

        const existingUser = await database.collection("user").findOne(
          { email: user.email.trim().toLowerCase() },
          { projection: { twoFactorEnabled: 1 } }
        );

        if (existingUser?.twoFactorEnabled) {
          return {
            error: "two_factor_required",
            errorDescription:
              "Two-factor authentication is enabled for this account. Sign in with your email and password to complete verification.",
          };
        }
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
