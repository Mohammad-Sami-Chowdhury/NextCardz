# NextCardz Better Auth setup

This branch migrates authentication to self-hosted Better Auth with MongoDB. The existing Mongoose `users` collection remains in place for customer profiles and order ownership; Better Auth stores credentials and sessions in its own collections.

## Required environment variables

Set these in the deployment environment and in `client/.env.local` for local development:

- `MONGO_URI`: existing MongoDB connection string and database.
- `BETTER_AUTH_SECRET`: a long, random secret (at least 32 characters). Keep it private.
- `BETTER_AUTH_URL`: canonical app origin, for example `https://www.nextcardz.com`.
- `NEXT_PUBLIC_APP_URL`: same canonical app origin.
- `INITIAL_ADMIN_EMAIL`: exact email that receives the initial `admin` role. Configured target: `mohammadsami11453@gmail.com`.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`: existing SMTP delivery settings.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: required to enable Google sign-in. If either is missing, Google sign-in is not configured.

For Google OAuth, add this authorized redirect URI in the Google OAuth client:

`https://www.nextcardz.com/api/auth/callback/google`

For local development use:

`http://localhost:3000/api/auth/callback/google`

Do not commit real secrets or production credentials.

## Existing-account migration

1. Take a full MongoDB backup before running any migration.
2. Set `MONGO_URI` and `INITIAL_ADMIN_EMAIL` in the environment used by the migration command.
3. From the `client` directory run:

   ```bash
   npm run auth:migrate:legacy
   ```

   This is a dry run. It reports eligible accounts and stops if it detects duplicate emails or an account conflict.
4. Review the report and confirm that the backup is available.
5. Apply the migration:

   ```bash
   npm run auth:migrate:legacy -- --apply
   ```

The script copies existing bcrypt password hashes into Better Auth credential accounts without changing the user's password. Existing Mongoose profile records and their ObjectIds are retained so order ownership remains connected. The configured initial admin receives the admin role. Accounts without an email or password are skipped and need a separate recovery decision.

Do not run the apply command against production until the dry-run output has been reviewed.

## Authentication features

- Email/password sign-in and registration
- Six-digit email verification codes (five-minute expiry)
- Email OTP password reset
- Google OAuth when credentials are configured
- Admin/user roles through Better Auth's admin plugin
- TOTP two-factor authentication and one-time backup codes
- The built-in two-factor challenge currently applies to email/password sign-ins. Better Auth does not automatically enforce this challenge for Google OAuth sign-ins; a separate custom challenge flow is required if that policy is needed.
- Active session listing and revocation
- Cookie-based sessions; legacy JWT/localStorage authentication endpoints are removed

## Deployment checklist

- Configure all required production environment variables.
- Ensure the MongoDB user can create indexes.
- Confirm the SMTP sender can deliver verification and reset emails.
- Configure the Google OAuth redirect URI if Google sign-in is required.
- Run the legacy-account migration once, after backup and dry-run review.
- Test registration, email verification, sign-in, Google sign-in, password reset, profile updates, order history, 2FA enrollment/challenge, and session revocation in staging before switching production traffic.
