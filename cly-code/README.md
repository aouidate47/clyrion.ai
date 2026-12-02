# CLY Code

CLY Code is Clyrion's terminal coding-agent foundation. It connects to the existing Aabd/Gemini workflow through an n8n webhook and provides local project inspection from the terminal.

## Requirements

- Node.js 20.11+
- npm
- Your existing n8n webhook URL and shared secret

## Setup

From the Clyrion application repository:

```bash
cd cly-code
npm install
cp .env.example .env
```

Set these values in `.env`:

```env
N8N_WEBHOOK_URL=https://your-n8n-instance/webhook/your-webhook
N8N_WEBHOOK_SECRET=your-existing-secret
```

Use the same webhook secret configured in the n8n workflow / server environment. Do not commit `.env`.

## Run

```bash
npm run dev
```

To inspect another project:

```bash
npm run dev -- --workspace /absolute/path/to/project
```

## Commands

- `/plan` and `/build`: switch agent modes.
- `/files [path]`: list project files.
- `/read <file>`: read a text file.
- `/search <text>`: search text in the project.
- `/workspace`: show the active directory.
- `/help`: show help.
- `/exit`: close the session.

Normal prompts are sent to Aabd through n8n using the existing request contract: `{ message, sessionId }` and the `x-clyrion-webhook-secret` header.

## Current MVP boundary

This first scaffold connects Gemini and provides read-only project inspection. It does **not** yet write files, apply patches, or execute shell commands. Those capabilities require a structured tool-call contract in the n8n workflow plus explicit local approval and diff review. The CLI deliberately does not execute model-generated shell commands.

## Architecture

- `src/index.ts`: terminal interaction and modes.
- `src/workspace.ts`: safe, read-only project listing, file reading and search.
- `src/n8n.ts`: authenticated webhook client.
- `src/load-env.ts`: minimal local environment loader.
