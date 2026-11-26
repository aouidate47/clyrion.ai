import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatRequest = { message?: unknown; sessionId?: unknown; isEdit?: unknown; editedMessageId?: unknown; };

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("__session")?.value;
  if (!sessionCookie) return NextResponse.json({ error: "Please sign in to use Clyrion." }, { status: 401 });

  let user;
  try { user = await adminAuth().verifySessionCookie(sessionCookie, true); }
  catch { return NextResponse.json({ error: "Your session has expired. Please sign in again." }, { status: 401 }); }

  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  const webhookSecret = process.env.N8N_WEBHOOK_SECRET;
  if (!webhookUrl || !webhookSecret) return NextResponse.json({ error: "The AI connection is not configured yet. Please try again later." }, { status: 503 });

  let body: ChatRequest;
  try { body = (await request.json()) as ChatRequest; }
  catch { return NextResponse.json({ error: "Invalid JSON request." }, { status: 400 }); }

  if (typeof body.message !== "string" || !body.message.trim()) return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
  if (body.message.length > 8000) return NextResponse.json({ error: "Your message is too long. The limit is 8,000 characters." }, { status: 413 });
  if (typeof body.sessionId !== "string" || !body.sessionId.trim() || body.sessionId.length > 200) return NextResponse.json({ error: "Invalid conversation session." }, { status: 400 });

  let target: URL;
  try { target = new URL(webhookUrl); } catch { return NextResponse.json({ error: "The AI connection is not configured correctly." }, { status: 503 }); }
  if (target.protocol !== "https:") return NextResponse.json({ error: "The AI connection must use HTTPS." }, { status: 503 });

  try {
    const upstream = await fetch(target, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-clyrion-webhook-secret": webhookSecret },
      body: JSON.stringify({
        message: body.message.trim(), userId: user.uid,
        sessionId: `${user.uid}:${body.sessionId}`,
        isEdit: body.isEdit === true,
        ...(body.isEdit === true && typeof body.editedMessageId === "string" ? { editedMessageId: body.editedMessageId.slice(0, 200) } : {}),
      }),
      cache: "no-store", signal: AbortSignal.timeout(45_000),
    });
    if (!upstream.ok) {
      console.error("n8n chat request failed with status:", upstream.status);
      return NextResponse.json({ error: "The AI service is temporarily unavailable. Please try again shortly." }, { status: 502 });
    }
    const data: unknown = await upstream.json();
    if (!data || typeof data !== "object" || !("reply" in data) || typeof data.reply !== "string" || !data.reply.trim()) {
      console.error("n8n returned an unexpected chat response.");
      return NextResponse.json({ error: "The AI service returned an invalid response. Please try again." }, { status: 502 });
    }
    const returnedSessionId = "sessionId" in data && typeof data.sessionId === "string" && data.sessionId.trim() ? data.sessionId : body.sessionId;
    return NextResponse.json({ reply: data.reply, sessionId: returnedSessionId });
  } catch (error) {
    console.error("Clyrion chat upstream request failed:", error instanceof Error ? error.name : "UnknownError");
    return NextResponse.json({ error: "Could not reach the AI service. Please try again shortly." }, { status: 502 });
  }
}
