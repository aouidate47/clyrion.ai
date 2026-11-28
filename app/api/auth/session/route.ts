import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";
const COOKIE_NAME = "__session";
const EXPIRES_IN = 5 * 24 * 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (typeof body.idToken !== "string" || !body.idToken) {
      return NextResponse.json({ error: "Missing Firebase ID token." }, { status: 400 });
    }
    const decoded = await adminAuth().verifyIdToken(body.idToken);
    const profileRef = adminDb().collection("users").doc(decoded.uid);
    const profile = await profileRef.get();
    await profileRef.set({
      uid: decoded.uid,
      email: decoded.email ?? null,
      displayName: decoded.name ?? null,
      photoURL: decoded.picture ?? null,
      lastLoginAt: new Date(),
      ...(profile.exists ? {} : { createdAt: new Date() }),
    }, { merge: true });
    const cookie = await adminAuth().createSessionCookie(body.idToken, { expiresIn: EXPIRES_IN });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(COOKIE_NAME, cookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: EXPIRES_IN / 1000,
    });
    return response;
  } catch (error) {
    console.error("Firebase session creation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "Could not establish a secure session." }, { status: 401 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
