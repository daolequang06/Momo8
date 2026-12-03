# Cloudflare Worker migration

This directory contains the Cloudflare Worker, the app's static frontend, and the D1 schema. The original ASP.NET Core backend remains in `../server` for local SQLite use.

## Setup after the Worker API is implemented

1. The D1 database is `momo8-db`; its ID is configured in `wrangler.jsonc`.
2. Apply the initial schema with `npx wrangler d1 migrations apply momo8-db --remote` before serving requests.
3. Connect a Worker to the GitHub repository. Set the build root directory to `cloudflare`, the production branch to `main`, and the Worker name to `momo8-app` (matching `wrangler.jsonc`).
4. Optionally configure the `GROQ_API_KEY`, `GROQ_MODEL`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_VERIFY_SERVICE_SID` Worker secrets to enable those integrations.
5. Keep Cloudflare's automatic deploy pointed at this directory; the repository root is still the original .NET app.

The Worker keeps API routes on the same origin as the copied frontend. D1 starts empty; the local SQLite data is not copied by deployment.

## Import the existing local SQLite data

Run `python scripts/export-sqlite-data.py` from this directory. It writes a private, Git-ignored SQL file to `.private/old-sqlite-data.sql`, preserving password salt/hash blobs and all app data tables.

To import into the local D1 used by `wrangler dev`, run `npx wrangler d1 execute momo8-db --local --file=.private/old-sqlite-data.sql`. To import into the online D1 instead, first log in with `npx wrangler login`, then run `npx wrangler d1 execute momo8-db --remote --file=.private/old-sqlite-data.sql`. Do not run the remote import against a D1 database that already has accounts with the same email; `INSERT OR IGNORE` deliberately leaves existing rows untouched.

Never commit a `.sqlite`, `.sqlite-wal`, or `.sqlite-shm` file, API key, or Cloudflare credential.
