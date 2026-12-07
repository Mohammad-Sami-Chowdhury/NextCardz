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

  for (const legacy of sourceUsers) {
    const email = String(legacy.email || "").trim().toLowerCase();
    if (!email || !legacy.password) {
      skipped += 1;
      continue;
    }

    const existing = await authUsers.findOne({
      email,
    });

    if (existing) {
      conflicts.push(email);
      continue;
    }

    ready += 1;

    if (!applyChanges) continue;

    const userId = legacy._id.toString();
    const name = [legacy.firstName, legacy.lastName].filter(Boolean).join(" ").trim() || "NextCardz User";
    const now = new Date();

    await authUsers.insertOne({
      _id: userId,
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
      userId,
      password: legacy.password,
      createdAt: legacy.createdAt || now,
      updatedAt: legacy.updatedAt || now,
    });
  }

  if (conflicts.length) {
    throw new Error(
      `Migration stopped because Better Auth already contains these emails: ${conflicts.join(", ")}. No automatic account merging was attempted.`
    );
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
