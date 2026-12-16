# Supabase Edge Function setup

Function name: `portfolio-chat`.

1. In Supabase Dashboard, open your project → **Edge Functions** → **Secrets**.
2. Add `OPENROUTER_API_KEY` with a newly rotated OpenRouter key. Optional: add `OPENROUTER_MODEL` (default: `openai/gpt-4o-mini`).
3. Deploy `functions/portfolio-chat/index.ts` as an Edge Function named `portfolio-chat`.
4. Since the static portfolio has no Supabase user login, configure this public function with JWT verification disabled. The function restricts browser CORS to the portfolio origin, but CORS is not caller authentication. Set an OpenRouter key budget and add rate limiting before public use.
5. The function URL is `https://<project-ref>.supabase.co/functions/v1/portfolio-chat`. Send that URL to update the portfolio's `API_ENDPOINT` and publish the frontend change.

The API key is read only with `Deno.env.get('OPENROUTER_API_KEY')`; never put it in website code, Git, or a chat message.
