# My Planner Eitaa message gateway

This Worker keeps the Eitaa program token on the server and never exposes it to browser JavaScript.

## Required configuration

1. Create a Cloudflare KV namespace and replace the placeholder ID in \`wrangler.toml\`.
2. Set \`EITAA_PROGRAM_TOKEN\` as a Worker Secret. Never commit it or paste it into the frontend.
3. Set \`APP_ORIGIN\` to the exact HTTPS origin hosting My Planner.
4. Deploy this Worker so the route \`/api/eitaa/messages\` is available on the same origin as the app, or configure a same-origin reverse proxy.
5. The app calls this endpoint only after the Eitaa SDK permission prompt is accepted.

## Security behavior

- Verifies Eitaa \`initData\` using the documented HMAC-SHA256 procedure.
- Rejects stale init data (older than 15 minutes) and users without \`allows_write_to_pm=true\`.
- Derives \`chat_id\` only from verified signed user data; it does not trust a browser-supplied chat ID.
- Enforces message length and uses a KV idempotency key to reduce duplicate sends.
- KV idempotency and per-user daily limits are best-effort; they are not atomic exactly-once delivery or a reading of Eitaa actual remaining credit balance.
- The Worker applies a conservative default cap of 10 messages per user per UTC day (configurable with `MAX_USER_MESSAGES_PER_DAY`, maximum 50).
- Eitaa's API response is checked before the request is reported as successful.

## Important limitations

The Eitaa API deducts one credit per successfully sent message. This Worker does not know the remaining daily credit balance unless Eitaa exposes a separate balance endpoint. Do not invent a remaining-credit value in the UI.
