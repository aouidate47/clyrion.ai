"use client";

import { useRouter } from "next/navigation";
import { isUserProfile } from "../../../lib/profiles";

export default function LoginPage() {
  const router = useRouter();

  const continueWithProvider = () => {
    try {
      const savedProfile = window.localStorage.getItem("clyrion-user-profile");
      router.replace(isUserProfile(savedProfile) ? "/chat" : "/role");
    } catch {
      router.replace("/role");
    }
  };

  return (
    <main className="cl-onboarding-screen">
      <div className="cl-onboarding-brand"><img src="/clyrion-mark-red.svg" alt="Clyrion" /><span>Clyrion</span></div>
      <section className="cl-onboarding-content" aria-labelledby="cl-login-title">
        <h1 id="cl-login-title">Welcome to Clyrion</h1>
        <p className="cl-onboarding-subtitle">Sign in to continue to your workspace.</p>
        <div className="cl-login-actions">
          <button type="button" className="cl-onboarding-continue" onClick={continueWithProvider}>Continue with Google</button>
          <button type="button" className="cl-onboarding-continue" onClick={continueWithProvider}>Continue with Apple</button>
        </div>
      </section>
    </main>
  );
}
