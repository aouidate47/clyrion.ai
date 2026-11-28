import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try { if (new URL(origin).host !== host) return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 }); }
    catch { return NextResponse.json({ error: "Invalid request origin." }, { status: 403 }); }
  }
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  const webhookSecret = process.env.N8N_WEBHOOK_SECRET;
  if (!webhookUrl || !webhookSecret) return NextResponse.json({ error: "The n8n workflow connection is not configured." }, { status: 503 });
  let body: { workflow?: unknown; payload?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 }); }
  if (typeof body.workflow !== "string" || !/^[a-zA-Z0-9_.:-]{1,100}$/.test(body.workflow)) return NextResponse.json({ error: "Invalid workflow identifier." }, { status: 400 });
  let parsed: URL;
  try { parsed = new URL(webhookUrl); } catch { return NextResponse.json({ error: "The n8n webhook URL is invalid." }, { status: 503 }); }
  if (parsed.protocol !== "https:") return NextResponse.json({ error: "The n8n webhook must use HTTPS." }, { status: 503 });
  try {
    const upstream = await fetch(parsed, { method: "POST", headers: { "Content-Type": "application/json", "x-clyrion-webhook-secret": webhookSecret }, body: JSON.stringify({ event: "voice_workflow", workflow: body.workflow, payload: body.payload && typeof body.payload === "object" ? body.payload : {} }), cache: "no-store", signal: AbortSignal.timeout(30000) });
    const text = await upstream.text();
    if (!upstream.ok) return NextResponse.json({ error: "The connected workflow returned an error." }, { status: 502 });
    let result: unknown = { accepted: true };
    try { result = text ? JSON.parse(text) : result; } catch { result = { accepted: true, message: text.slice(0, 1000) }; }
    return NextResponse.json({ ok: true, result });
  } catch { return NextResponse.json({ error: "Could not reach the connected workflow." }, { status: 502 }); }
}