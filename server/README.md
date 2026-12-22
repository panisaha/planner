# My Planner server APIs

The Worker handles Eitaa messaging and server-issued guest identities.

## Guest identity setup

1. Create a Cloudflare Worker using this directory's `wrangler.toml`.
2. Create a Durable Object SQLite binding named `IDENTITY_COUNTER` for class `IdentityCounter` (the migration is included).
3. Set Worker secret `APPWRITE_API_KEY`. The key needs permission to create rows in the Appwrite TablesDB.
4. Confirm `APPWRITE_DATABASE_ID` is the exact database ID (currently configured as `MyPlannerDB`) and the table ID is `users`.
5. Keep `APP_ORIGIN` set to the exact origin hosting the app.
6. Deploy the Worker and route `/api/identity/guest` and `/api/eitaa/messages` to it. The frontend currently calls the same-origin path `/api/identity/guest`; if the Worker is on a workers.dev hostname, configure a same-origin route/proxy or update the frontend endpoint.

The Durable Object serializes number allocation and keeps a request-id mapping so retries do not allocate a second number. The Worker writes the guest record to Appwrite before returning the identity. The browser stores only the returned identity; it no longer generates public IDs or maintains a local counter.

## Existing Eitaa messaging

Set `EITAA_PROGRAM_TOKEN` as a Worker secret and configure the `NOTIFICATION_KV` namespace. Do not place secrets in frontend files or Git.
