"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isUserProfile } from "../lib/profiles";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    try {
      const savedProfile = window.localStorage.getItem("clyrion-user-profile");
      router.replace(isUserProfile(savedProfile) ? "/chat" : "/login");
    } catch {
      router.replace("/login");
    }
  }, [router]);

  return <div className="cl-onboarding-loading" aria-label="Loading Clyrion"><img src="/clyrion-mark-red.svg" alt="Clyrion" /></div>;
}
