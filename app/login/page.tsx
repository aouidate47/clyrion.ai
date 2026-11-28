"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { getFirebaseAuth, getGoogleProvider } from "@/lib/firebase/client";

function GoogleIcon() {
  return <svg viewBox="0 0 48 48" className="h-5 w-5 shrink-0" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function establishSession(user: { getIdToken: () => Promise<string> }) {
    const response = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: await user.getIdToken() }),
    });
    if (!response.ok) throw new Error("Clyrion could not establish a secure session. Check Firebase Admin configuration.");
    const next = new URLSearchParams(window.location.search).get("next");
    const destination = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
    router.replace(destination);
    router.refresh();
  }

  async function signInGoogle() {
    setBusy(true);
    setNotice("");
    try {
      const result = await signInWithPopup(getFirebaseAuth(), getGoogleProvider());
      await establishSession(result.user);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to sign in with Google.");
      setBusy(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const auth = getFirebaseAuth();
      const result = creatingAccount
        ? await createUserWithEmailAndPassword(auth, email.trim(), password)
        : await signInWithEmailAndPassword(auth, email.trim(), password);
      await establishSession(result.user);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to sign in. Check your email and password.");
      setBusy(false);
    }
  }

  const socialBtn = "flex h-10 w-full items-center justify-center gap-3 rounded-[10px] bg-[#333333] text-[16px] text-[#F1F1F1] transition hover:bg-[#3B3B3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <main className="login-page min-h-screen bg-[#111111] px-[27px] pb-12 pt-[72px] text-[#F1F1F1]">
      <div className="mx-auto w-full max-w-[720px]">
        <header className="flex items-center gap-2 pl-[9px]"><img src="/clyrion-mark-red.svg" alt="" aria-hidden="true" className="h-7 w-7 object-contain"/><span className="font-serif text-[29px] font-semibold leading-none tracking-tight text-white">Clyrion</span></header>
        <div className="mt-[92px] text-center"><h1 className="mx-auto max-w-[680px] font-serif text-[56px] font-normal leading-[1.08] tracking-[-0.045em] text-[#F1F1F1] sm:text-[68px]">Ideas deserve more<span className="text-[#B41F1F]">.</span></h1><p className="mt-5 font-serif text-[18px] leading-snug text-[#E7E7E7] sm:text-[21px]">Bring your models, tools, and ideas together in one workspace.</p></div>
        <section className="mt-[34px] rounded-[36px] border border-white/[0.055] px-[30px] py-[30px] sm:mt-[38px] sm:px-10 sm:py-10">
          <button type="button" disabled={busy} onClick={signInGoogle} className={socialBtn}><GoogleIcon/> Continue with Google</button>
          <p className="my-[13px] text-center text-[12px] text-[#A5A5A5]">OR</p>
          <form onSubmit={handleSubmit} className="space-y-[13px]">
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Enter your email" autoComplete="email" disabled={busy} className="h-10 w-full rounded-[10px] border border-transparent bg-[#1F1F1F] px-4 text-[16px] text-white placeholder:text-[#A0A0A0] focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/15"/>
            <input type="password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" autoComplete={creatingAccount ? "new-password" : "current-password"} disabled={busy} className="h-10 w-full rounded-[10px] border border-transparent bg-[#1F1F1F] px-4 text-[16px] text-white placeholder:text-[#A0A0A0] focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/15"/>
            <button type="submit" disabled={busy} className="h-10 w-full rounded-[10px] bg-[#F0F0F0] text-[16px] font-medium text-[#171717] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:cursor-not-allowed disabled:opacity-60">{busy ? "Please wait..." : creatingAccount ? "Create account" : "Continue with email"}</button>
          </form>
          <button type="button" disabled={busy} onClick={() => { setCreatingAccount((value) => !value); setNotice(""); }} className="mt-4 block w-full text-center text-[13px] text-[#B8B8B8] underline underline-offset-4 hover:text-white">{creatingAccount ? "Already have an account? Sign in" : "New to Clyrion? Create an account"}</button>
          {notice && <p role="alert" className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm leading-relaxed text-white/80">{notice}</p>}
          <p className="mt-[13px] text-center text-[12px] leading-relaxed text-[#999999]">By continuing, you acknowledge Clyrion&rsquo;s <Link href="/privacy" className="text-[#69A9F5] underline underline-offset-4 hover:text-[#8ABCF8]">Privacy Policy</Link>.</p>
        </section>
      </div>
    </main>
  );
}
