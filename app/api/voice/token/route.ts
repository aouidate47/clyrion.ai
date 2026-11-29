import { CLYRION_COMPANY_CONTEXT, CLYRION_VOICE_INSTRUCTIONS } from "../../../../lib/clyrion-knowledge";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIVE_MODEL = process.env.GEMINI_LIVE_MODEL || "gemini-3.8-live";
const tokenRequests = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try { if (new URL(origin).host !== host) return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 }); }
    catch { return NextResponse.json({ error: "Invalid request origin." }, { status: 403 }); }
  }

  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const nowForLimit = Date.now();
  const currentLimit = tokenRequests.get(clientIp);
  if (currentLimit && currentLimit.resetAt > nowForLimit && currentLimit.count >= 8) return NextResponse.json({ error: "Too many voice sessions. Wait a minute and try again." }, { status: 429 });
  if (!currentLimit || currentLimit.resetAt <= nowForLimit) tokenRequests.set(clientIp, { count: 1, resetAt: nowForLimit + 60_000 });
  else tokenRequests.set(clientIp, { count: currentLimit.count + 1, resetAt: currentLimit.resetAt });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "Gemini Live is not configured. Add GEMINI_API_KEY to the server environment." }, { status: 503 });

  try {
    const now = Date.now();
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1alpha/auth_tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        uses: 1,
        expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 60 * 1000).toISOString(),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const responseText = await upstream.text();
    let data: any = {};
    try { data = responseText ? JSON.parse(responseText) : {}; } catch { data = {}; }

    if (!upstream.ok || typeof data?.name !== "string") {
      const googleError = data?.error;
      console.error("Gemini ephemeral token request failed:", JSON.stringify({
        httpStatus: upstream.status,
        status: googleError?.status || null,
        code: googleError?.code || null,
        message: typeof googleError?.message === "string" ? googleError.message.slice(0, 1000) : null,
      }));
      return NextResponse.json({ error: "Gemini could not provision a Live session. Check the Vercel runtime logs for the Google API error details." }, { status: 502 });
    }
    return NextResponse.json({ token: data.name, model: LIVE_MODEL, expiresAt: data.expireTime || null, knowledge: { company: CLYRION_COMPANY_CONTEXT, systemInstruction: CLYRION_VOICE_INSTRUCTIONS } }, { headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    console.error("Gemini Live token provisioning failed:", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ error: "Could not connect to Gemini Live. Please try again." }, { status: 502 });
  }
}
