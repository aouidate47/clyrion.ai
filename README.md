# Clyrion AI

Clyrion's application repository. The marketing website lives in `clyrion.com`.

## Setup

1. Install dependencies with `npm install`.
2. Configure `N8N_WEBHOOK_URL` and `N8N_WEBHOOK_SECRET` in your environment.
3. Run `npm run dev`.

The app is served from the workspace at `/` and `/workspace`.


## Gemini Live voice calls

Set `GEMINI_API_KEY` as a server-only environment variable in Vercel (Production and Preview if you test preview deployments). The app provisions a single-use, short-lived Gemini Live token through `/api/voice/token`; the long-lived API key is never sent to the browser. `GEMINI_LIVE_MODEL` is optional and defaults to `gemini-3.8-live`.

Voice workflow actions are optional. When `N8N_WEBHOOK_URL` and `N8N_WEBHOOK_SECRET` are configured, Gemini can route an explicitly requested workflow through `/api/voice/action` to the existing n8n webhook. The webhook secret remains server-side.
