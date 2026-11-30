"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPopup,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendEmailVerification,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signOut,
} from "firebase/auth";
import { auth } from "../../../lib/auth";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 384 512" className="h-5 w-5 shrink-0 fill-current" aria-hidden="true">
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  );
}

function getAuthError(error: unknown) {
  const code = typeof error === "object" && error && "code" in error
    ? String((error as { code?: unknown }).code)
    : "";

  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Log in instead.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/weak-password":
      return "Choose a stronger password (at least 6 characters).";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "The email or password is incorrect.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a little and try again.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    default:
      return "Authentication failed. Please try again.";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [isPendingEmailLink, setIsPendingEmailLink] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("verification") === "required") {
      setNotice("Please verify your email address before entering Clyrion.");
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user?.emailVerified) router.replace("/chat");
    });

    if (isSignInWithEmailLink(auth, window.location.href)) {
      const savedEmail = window.localStorage.getItem("clyrionSignInEmail");
      if (savedEmail) {
        setIsLoading(true);
        signInWithEmailLink(auth, savedEmail, window.location.href)
          .then(async (credential) => {
            window.localStorage.removeItem("clyrionSignInEmail");
            await credential.user.reload();
            router.replace("/chat");
          })
          .catch((error) => {
            console.error("Email-link sign-in failed:", error);
            setNotice("This sign-in link is invalid or has expired. Request a new link.");
          })
          .finally(() => setIsLoading(false));
      } else {
        setIsPendingEmailLink(true);
        setNotice("Enter the email address that received this sign-in link to continue.");
      }
    }

    return unsubscribe;
  }, [router]);

  async function handleSocialSignIn(providerName: "google" | "apple") {
    setNotice("");
    setIsLoading(true);

    try {
      const provider = providerName === "google"
        ? new GoogleAuthProvider()
        : new OAuthProvider("apple.com");

      provider.setCustomParameters(
        providerName === "google" ? { prompt: "select_account" } : { locale: "en" },
      );

      const credential = await signInWithPopup(auth, provider);
      await credential.user.reload();

      if (!credential.user.emailVerified) {
        setNotice("Please verify your email address before entering Clyrion.");
        await signOut(auth);
        return;
      }

      router.replace("/chat");
    } catch (error) {
      const code = typeof error === "object" && error && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";

      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        setNotice("Sign-in was cancelled. You can try again.");
      } else if (code === "auth/operation-not-allowed") {
        setNotice(`${providerName === "google" ? "Google" : "Apple"} sign-in is not enabled in Firebase yet.`);
      } else if (code === "auth/account-exists-with-different-credential") {
        setNotice("An account already exists with this email using another sign-in method. Log in with that method first.");
      } else {
        setNotice(getAuthError(error));
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setIsLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (isSignUp) {
        const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
        await sendEmailVerification(credential.user);
        await signOut(auth);
        setNotice("Account created. Check your inbox and verify your email before logging in.");
        setIsSignUp(false);
        setPassword("");
      } else if (isPendingEmailLink) {
        const credential = await signInWithEmailLink(auth, normalizedEmail, window.location.href);
        window.localStorage.removeItem("clyrionSignInEmail");
        await credential.user.reload();
        router.replace("/chat");
      } else {
        const checkResponse = await fetch("/api/auth/check-existing-user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: normalizedEmail }),
        });
        const checkResult = await checkResponse.json() as { error?: string };
        if (!checkResponse.ok) {
          setNotice(checkResult.error || "We couldn't verify this email. Please try again.");
          return;
        }

        await sendSignInLinkToEmail(auth, normalizedEmail, {
          url: `${window.location.origin}/login`,
          handleCodeInApp: true,
        });
        window.localStorage.setItem("clyrionSignInEmail", normalizedEmail);
        setNotice("Sign-in link sent. Check your inbox and open the link on this device.");
      }
    } catch (error) {
      setNotice(getAuthError(error));
    } finally {
      setIsLoading(false);
    }
  }

  const socialBtn = "flex h-10 w-full items-center justify-center gap-3 rounded-[10px] bg-[#333333] text-[16px] text-[#F1F1F1] transition hover:bg-[#3B3B3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

  return (
    <main className="flex min-h-[100dvh] flex-col overflow-y-auto bg-[#111111] px-[27px] py-[calc(28px+env(safe-area-inset-top))] text-[#F1F1F1]">
      <div className="mx-auto my-auto w-full max-w-[720px] py-6 sm:scale-[0.9] sm:origin-center">
        <header className="flex items-center gap-2 pl-[9px]">
          <img src="/clyrion-mark-red.svg" alt="" aria-hidden="true" className="h-7 w-7 object-contain" />
          <span className="font-serif text-[29px] font-semibold leading-none tracking-tight text-[#B41F1F]">Clyrion</span>
        </header>

        <div className="mt-8 text-center">
          <h1 className="mx-auto max-w-[680px] font-serif text-[40px] font-normal leading-[1.08] tracking-[-0.045em] text-[#F1F1F1] sm:text-[56px] md:text-[68px]">
            Ideas deserve more<span className="text-[#B41F1F]">.</span>
          </h1>
          <p className="mt-3 font-serif text-[16px] leading-snug text-[#E7E7E7] sm:mt-5 sm:text-[21px]">
            Bring your models, tools, and ideas together in one workspace.
          </p>
        </div>

        <section className="mt-6 rounded-[28px] border border-white/[0.055] px-5 py-6 sm:mt-[38px] sm:rounded-[36px] sm:px-10 sm:py-10">
          <div className="space-y-[13px]">
            <button type="button" onClick={() => handleSocialSignIn("google")} disabled={isLoading} className={socialBtn + " disabled:cursor-not-allowed disabled:opacity-60"}>
              <GoogleIcon />
              Continue with Google
            </button>
            <button type="button" onClick={() => handleSocialSignIn("apple")} disabled={isLoading} className={socialBtn + " disabled:cursor-not-allowed disabled:opacity-60"}>
              <AppleIcon />
              Continue with Apple
            </button>
          </div>

          <p className="my-[13px] text-center text-[12px] text-[#A5A5A5]">OR</p>

          <form onSubmit={handleSubmit} className="space-y-[17px]">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              className="h-10 w-full rounded-[10px] border border-transparent bg-[#1F1F1F] px-4 text-[16px] text-white placeholder:text-[#A0A0A0] focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/15"
            />
            {isSignUp && (
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password"
                autoComplete="new-password"
                className="h-10 w-full rounded-[10px] border border-transparent bg-[#1F1F1F] px-4 text-[16px] text-white placeholder:text-[#A0A0A0] focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/15"
              />
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="h-10 w-full rounded-[10px] bg-[#F0F0F0] text-[16px] font-medium text-[#171717] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              {isLoading ? "Please wait..." : isSignUp ? "Create account" : isPendingEmailLink ? "Continue with email" : "Log in with email"}
            </button>
          </form>

          <p className="mt-4 text-center text-[13px] text-[#A5A5A5]">
            {isSignUp ? "Already have an account? " : "New to Clyrion? "}
            <button
              type="button"
              onClick={() => {
                setIsSignUp((value) => !value);
                setIsPendingEmailLink(false);
                setPassword("");
                setNotice("");
              }}
              className="text-white underline underline-offset-4 hover:text-white/80"
            >
              {isSignUp ? "Log in" : "Create an account"}
            </button>
          </p>

          {notice && <p role="status" className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/80">{notice}</p>}

          <p className="mt-[13px] text-center text-[12px] leading-relaxed text-[#999999]">
            By continuing, you acknowledge Clyrion&rsquo;s{" "}
            <Link href="https://clyrion-com.vercel.app/privacy" className="text-[#69A9F5] underline underline-offset-4 hover:text-[#8ABCF8]">Privacy Policy</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
