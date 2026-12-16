# Chetan portfolio chat Worker

This Cloudflare Worker keeps the OpenRouter API key server-side. It reads the portfolio knowledge file from GitHub Pages and sends it with the system prompt on each chat request.

## Deploy

1. From this directory, install Wrangler: `npm install --save-dev wrangler`.
2. Sign in: `npx wrangler login`.
3. Add a **newly rotated** OpenRouter key as a Cloudflare secret: `npx wrangler secret put OPENROUTER_API_KEY`.
4. Publish the Worker: `npx wrangler deploy`.
5. Copy the Worker URL ending in `.workers.dev`.
6. Set `API_ENDPOINT` in `../public/portfolio-interactions.js` to that Worker URL, rebuild the portfolio, and publish the site.

Never put the API key in this repository, `wrangler.jsonc`, the website JavaScript, or a GitHub commit. The Worker only accepts requests from the configured GitHub Pages origin. The model can be changed with the `MODEL` variable in `wrangler.jsonc`.
