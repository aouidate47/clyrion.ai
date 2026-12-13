# Clyrion AI

Clyrion's application repository. The marketing website lives in `clyrion.com`.

## Setup

1. Install dependencies with `npm install`.
2. Configure `N8N_WEBHOOK_URL` and `N8N_WEBHOOK_SECRET` in your environment.
3. Run `npm run dev`.

The app is served from the workspace at `/` and `/workspace`.

## Clyrion's own AI model

### Direction

Clyrion will develop its own self-hosted model, starting with **Clyrion Model 0.1**. The initial approach is to fine-tune a commercially suitable open-weight base model—not train a foundation model from scratch.

Qwen is a candidate to evaluate, subject to checking the exact model's commercial licence and suitability.

### Initial scope

The first model should focus on:

- Instruction-following and helpful responses.
- Coding, code explanation, and debugging.
- Tool use and structured function calling for Aabd.
- Multilingual performance, especially English, French, Arabic, and Moroccan Darija.

### Training and evaluation plan

1. Select and benchmark a suitable 7B–8B-class open-weight model.
2. Prepare a high-quality, rights-cleared Clyrion dataset covering the target skills and languages.
3. Fine-tune using LoRA or QLoRA.
4. Evaluate instruction following, coding, tool calling, multilingual quality, safety, and reliability against a baseline.
5. Iterate on the dataset and training configuration based on evaluation results.
6. Deploy the resulting model on rented GPU infrastructure and connect CLY Chat through Clyrion's own inference API.

A GPU with around 24 GB VRAM may be a practical starting point for QLoRA experiments on a 7B–8B model, depending on sequence length, batch size, and implementation. This is an experimental starting point, not a guarantee for every configuration or production serving workload.

### Initial budget and infrastructure

- Target approximately **1,000 MAD** for early GPU-rental experiments.
- Rent GPU capacity first; do not purchase a GPU workstation until actual training and serving requirements are measured.
- This budget is for initial fine-tuning experiments, not training a competitive foundation model from scratch.

### Terminology

- **Fine-tuning:** adapt an existing model's weights and behavior using additional training examples.
- **Training from scratch:** train a new foundation model from randomly initialized weights; this is a much larger future undertaking requiring substantially more data, compute, and research.

This section describes the agreed development direction. It does not mean the model has already been trained, deployed, or integrated.

## Gemini Live voice calls

Set `GEMINI_API_KEY` as a server-only environment variable in Vercel (Production and Preview if you test preview deployments). The app provisions a single-use, short-lived Gemini Live token through `/api/voice/token`; the long-lived API key is never sent to the browser. `GEMINI_LIVE_MODEL` is optional and defaults to `gemini-3.8-live`.

Voice workflow actions are optional. When `N8N_WEBHOOK_URL` and `N8N_WEBHOOK_SECRET` are configured, Gemini can route an explicitly requested workflow through `/api/voice/action` to the existing n8n webhook. The webhook secret remains server-side.

The own-model roadmap above is focused on developing Clyrion's model for its inference stack; existing voice integrations remain documented separately.
