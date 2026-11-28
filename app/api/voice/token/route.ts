import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIVE_MODEL = process.env.GEMINI_LIVE_MODEL || "gemini-3.8-live";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try { if (new URL(origin).host !== host) return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 }); }
    catch { return NextResponse.json({ error: "Invalid request origin." }, { status: 403 }); }
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Gemini Live is not configured. Add GEMINI_API_KEY to the server environment." }, { status: 503 });

  try {
    const now = Date.now();
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        uses: 1,
        expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 60 * 1000).toISOString(),
        liveConnectConstraints: {
          model: "models/" + LIVE_MODEL,
          config: {
            responseModalities: ["AUDIO"],
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction: { parts: [{ text: "You are Clyrion, a clear and capable AI voice assistant inside the Clyrion workspace. Speak naturally and concisely. Respond in the language the user speaks. You may call trigger_clyrion_workflow only when the user explicitly requests a connected workflow. Never claim an action succeeded unless the tool response confirms it." }] },
            tools: [{ functionDeclarations: [{
              name: "trigger_clyrion_workflow",
              description: "Run an explicitly requested Clyrion backend action through the connected n8n workflow.",
              parameters: { type: "OBJECT", properties: { workflow: { type: "STRING", description: "Workflow or action identifier." }, payload: { type: "OBJECT", description: "Structured workflow input." } }, required: ["workflow"] }
            }] }],
          },
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const data = await upstream.json();
    if (!upstream.ok || typeof data?.name !== "string") {
      console.error("Gemini ephemeral token request failed:", upstream.status);
      return NextResponse.json({ error: "Gemini could not provision a Live session. Check the API key and Live API access." }, { status: 502 });
    }
    return NextResponse.json({ token: data.name, model: LIVE_MODEL, expiresAt: data.expireTime || null }, { headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    console.error("Gemini Live token provisioning failed:", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ error: "Could not connect to Gemini Live. Please try again." }, { status: 502 });
  }
}