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
    const decodedToken = await adminAuth().verifyIdToken(body.idToken);
    const profileRef = adminDb().collection("users").doc(decodedToken.uid);
    const profile = await profileRef.get();
    await profileRef.set({
      uid: decodedToken.uid,
      email: decodedToken.email ?? null,
      displayName: decodedToken.name ?? null,
      photoURL: decodedToken.picture ?? null,
      lastLoginAt: new Date(),
      ...(profile.exists ? {} : { createdAt: new Date() }),
    }, { merge: true });
    const sessionCookie = await adminAuth().createSessionCookie(body.idToken, { expiresIn: EXPIRES_IN });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(COOKIE_NAME, sessionCookie, {
      httpOnly: true, secure: process.env.NODE_ENV === "production",
      sameSite: "lax", path: "/", maxAge: EXPIRES_IN / 1000,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Could not establish a secure session." }, { status: 401 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE_NAME, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
