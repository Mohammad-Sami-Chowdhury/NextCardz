import "dotenv/config";
import { MongoClient, ObjectId } from "mongodb";

const uri = process.env.MONGO_URI;
const adminEmail = (process.env.INITIAL_ADMIN_EMAIL || "").trim().toLowerCase();
const applyChanges = process.argv.includes("--apply");

if (!uri) {
  throw new Error("MONGO_URI is required.");
}

const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db();
  const legacyUsers = db.collection("users");
  const authUsers = db.collection("user");
  const authAccounts = db.collection("account");

  const sourceUsers = await legacyUsers.find({}).toArray();
  const seenEmails = new Set();
  const duplicates = [];

  for (const user of sourceUsers) {
    const email = String(user.email || "").trim().toLowerCase();
    if (!email) continue;
    if (seenEmails.has(email)) duplicates.push(email);
    seenEmails.add(email);
  }

  if (duplicates.length) {
    throw new Error(
      `Duplicate emails exist in the legacy users collection: ${[...new Set(duplicates)].join(", ")}. Resolve them manually before migration.`
    );
  }

  let ready = 0;
  let skipped = 0;
  const conflicts = [];
  const candidates = [];

  // Complete the preflight before writing anything. This prevents a partial
  // migration if one account already exists in Better Auth.
  for (const legacy of sourceUsers) {
    const email = String(legacy.email || "").trim().toLowerCase();
    if (!email || !legacy.password) {
      skipped += 1;
      continue;
    }

    const userId = legacy._id.toString();
    const authUserObjectId = new ObjectId(userId);
    const [existingUser, existingAccount] = await Promise.all([
      authUsers.findOne({ email }),
      authAccounts.findOne({ userId: authUserObjectId, providerId: "credential" }),
    ]);

    if (existingUser || existingAccount) {
      conflicts.push(email);
      continue;
    }

    candidates.push({ legacy, email, userId, authUserObjectId });
  }

  if (conflicts.length) {
    throw new Error(
      `Migration stopped before writing because Better Auth already contains conflicting accounts: ${[...new Set(conflicts)].join(", ")}. No automatic account merging was attempted.`
    );
  }

  ready = candidates.length;

  if (applyChanges) {
    for (const { legacy, email, userId, authUserObjectId } of candidates) {
      const name = [legacy.firstName, legacy.lastName].filter(Boolean).join(" ").trim() || "NextCardz User";
      const now = new Date();

      await authUsers.insertOne({
        _id: authUserObjectId,
        name,
        email,
        emailVerified: Boolean(legacy.isVerified),
        image: legacy.profilePicture || "",
        firstName: legacy.firstName || "",
        lastName: legacy.lastName || "",
        phone: legacy.phone || "",
        profilePicture: legacy.profilePicture || "",
        bio: legacy.bio || "",
        company: legacy.company || "",
        position: legacy.position || "",
        website: legacy.website || "",
        addresses: Array.isArray(legacy.addresses) ? legacy.addresses : [],
        role:
          adminEmail && email === adminEmail
            ? "admin"
            : "user",
        banned: false,
        banReason: null,
        banExpires: null,
        createdAt: legacy.createdAt || now,
        updatedAt: legacy.updatedAt || now,
      });

      await authAccounts.insertOne({
        _id: new ObjectId(),
        accountId: userId,
        providerId: "credential",
        userId: authUserObjectId,
        password: legacy.password,
        createdAt: legacy.createdAt || now,
        updatedAt: legacy.updatedAt || now,
      });

      await legacyUsers.updateOne(
        { _id: legacy._id },
        {
          $set: {
            role: adminEmail && email === adminEmail ? "admin" : "user",
            isVerified: Boolean(legacy.isVerified),
            updatedAt: now,
          },
        }
      );
    }
  }

  console.log(
    JSON.stringify(
      {
        mode: applyChanges ? "APPLY" : "DRY RUN",
        legacyUsers: sourceUsers.length,
        readyToMigrate: ready,
        skippedWithoutEmailOrPassword: skipped,
        adminEmailConfigured: Boolean(adminEmail),
        note: applyChanges
          ? "Legacy bcrypt hashes were copied unchanged into Better Auth credential accounts."
          : "No database changes were made. Re-run with --apply only after taking a database backup.",
      },
      null,
      2
    )
  );
} finally {
  await client.close();
}
