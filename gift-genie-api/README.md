# Gift Genie API

Small Cloudflare Worker that keeps the Claude API key private for aiforlazy.com/gifts.

Deploy:
1. `npm install`
2. `npx wrangler login`
3. `npx wrangler secret put ANTHROPIC_API_KEY` (paste the key when asked)
4. `npx wrangler deploy`, then put the printed URL + `/api/gifts` into `API` in `gifts/index.html`.

Settings in `wrangler.toml`: `MODEL`, `ALLOWED_ORIGINS`, and the per-visitor rate limit (6 searches a minute).
