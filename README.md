# Clyrion AI

Clyrion's application repository. The marketing website lives in `clyrion.com`.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Create a Supabase project and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. In Supabase Authentication, enable Google and Apple providers only after configuring their OAuth credentials. Configure the Site URL and redirect URL to include `https://clyrion.ai/auth/callback` (and your local development callback).
5. Configure `N8N_WEBHOOK_URL` and `N8N_WEBHOOK_SECRET` in your environment.
6. Run `npm run dev`.

## Authentication

- The login page uses the Clyrion.com login design.
- Email sign-in uses a Supabase magic link; first-time verified users can be created automatically.
- Google and Apple sign-in use Supabase OAuth providers.
- Middleware protects application routes and the chat API.
- The chat API verifies the Supabase user and namespaces the n8n session with that user's ID.

The public Supabase publishable key is intended for browser use. Never put a Supabase service-role key, OAuth client secret, provider token, or n8n webhook secret in a `NEXT_PUBLIC_*` variable or client-side code.

Per-user Gmail, Calendar, Drive, GitHub, Tavily, and LinkedIn connector-token storage and execution are a separate next implementation phase; the current fixed n8n credentials must not be treated as multi-user safe.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
npm start
```
