"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../../lib/auth";

export default function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAuthorized(false);
        router.replace("/login");
        return;
      }

      if (!user.emailVerified) {
        setAuthorized(false);
        try {
          await signOut(auth);
        } finally {
          router.replace("/login?verification=required");
        }
        return;
      }

      setAuthorized(true);
    });

    return unsubscribe;
  }, [router]);

  if (!authorized) {
    return (
      <div className="cl-onboarding-loading" aria-label="Checking your account">
        <img src="/clyrion-mark-red.svg" alt="Clyrion" />
      </div>
    );
  }

  return <>{children}</>;
}
