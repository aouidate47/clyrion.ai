import type { AgentConfig, AgentReply } from "./types.js";

function extractText(payload: unknown): string {
  if (typeof payload === "string") return payload;
  if (Array.isArray(payload)) {
    for (const item of payload) {
      const text = extractText(item);
      if (text) return text;
    }
  }
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    for (const key of ["output", "response", "text", "message", "content", "answer"]) {
      const value = obj[key];
      if (typeof value === "string" && value.trim()) return value;
    }
    for (const value of Object.values(obj)) {
      if (typeof value === "object") {
        const nested = extractText(value);
        if (nested) return nested;
      }
    }
  }
  return "";
}

export async function askAabd(
  config: AgentConfig,
  message: string,
  sessionId: string
): Promise<AgentReply> {
  const response = await fetch(config.webhookUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-clyrion-webhook-secret": config.webhookSecret
    },
    body: JSON.stringify({ message, sessionId }),
    signal: AbortSignal.timeout(120_000)
  });

  const body = await response.text();
  if (!response.ok) {
    throw new Error(`n8n returned HTTP ${response.status}: ${body.slice(0, 500)}`);
  }

  let parsed: unknown = body;
  try { parsed = JSON.parse(body); } catch { /* plain text response */ }
  const text = extractText(parsed) || (typeof parsed === "string" ? parsed : JSON.stringify(parsed, null, 2));
  return { text, raw: parsed };
}
