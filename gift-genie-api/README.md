# Gift Genie API

Small Cloudflare Worker that keeps the Claude API key private for aiforlazy.com/gifts.

Deploy:
1. `npm install`
2. `npx wrangler login`
3. `npx wrangler secret put ANTHROPIC_API_KEY` (paste the key when asked)
4. `npx wrangler deploy`, then put the printed URL + `/api/gifts` into `API` in `gifts/index.html`.

Settings in `wrangler.toml`: `MODEL`, `ALLOWED_ORIGINS`, and the per-visitor rate limit (6 searches a minute).

## Live version
The live Worker (gift-genie-api.rafael-constantinou9.workers.dev) runs `dashboard/worker.js`, a single-file copy with no build step, pasted into the Cloudflare dashboard editor. The secret `ANTHROPIC_API_KEY` is set in the dashboard under Settings > Variables and Secrets.
