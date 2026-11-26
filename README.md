# Clyrion AI

Clyrion's application repository. The marketing website lives in `clyrion.com`.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Create a dedicated Firebase project for Clyrion. Do not reuse Parkiti's Firebase project for production customer data.
4. Register a Web App in Firebase Project Settings and set the six `NEXT_PUBLIC_FIREBASE_*` web configuration values.
5. Enable Email link, Google and Apple providers in Firebase Authentication. Add `clyrion.ai` and your local development host to Firebase Authentication's authorized domains.
6. Create a Firebase Admin service account for the Clyrion project. Set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` as server-only Vercel environment variables. Never expose these with a `NEXT_PUBLIC_*` prefix.
7. Create the Cloud Firestore database and deploy the included `firestore.rules`. User-owned records must be stored below `users/{uid}`.
8. Configure `N8N_WEBHOOK_URL` and `N8N_WEBHOOK_SECRET` in Vercel. The browser must never call the n8n webhook directly.
9. Run `npm run dev`.

## Authentication and data isolation

- Login uses Firebase Authentication: Google, Apple, and passwordless email-link sign-in.
- A server endpoint exchanges the Firebase ID token for an HttpOnly, secure session cookie.
- Middleware uses the cookie for page routing; protected API routes verify the session cookie with Firebase Admin before processing requests.
- The chat API forwards only the verified Firebase UID to n8n and namespaces conversation sessions by UID.
- Firestore client access is restricted by the included rules to each authenticated user's `users/{uid}` document subtree.

The Firebase web config is designed for browser use and is not a service-account secret. Never commit Firebase Admin private keys, OAuth client secrets, provider access tokens, or the n8n webhook secret. Do not copy Parkiti's Admin service-account credentials into Clyrion.

Per-user Gmail, Calendar, Drive, GitHub, Tavily, and LinkedIn connector token storage and execution remain a separate implementation phase. Fixed credentials inside the shared n8n agent are not safe for multi-user production use.

## Build

```bash
npm run build
npm start
```
