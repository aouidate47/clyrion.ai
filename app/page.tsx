"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../lib/auth";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user?.emailVerified) {
        router.replace("/chat");
        return;
      }

      if (user) await signOut(auth);
      router.replace("/login");
    });

    return unsubscribe;
  }, [router]);

  return <div className="cl-onboarding-loading" aria-label="Loading Clyrion"><img src="/clyrion-mark-red.svg" alt="Clyrion" /></div>;
}
