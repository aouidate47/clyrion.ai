"use client";

import { useEffect, useState } from "react";
import CodeWorkspace from "../../components/CodeWorkspace";
import ClyrionApp from "../../components/ClyrionApp";
import { CodeRoute } from "../../components/CodeUpgradeGate";

const FRONTEND_PLAN_KEY = "clyrion_is_pro";

export default function CodePage() {
  const [isPro, setIsPro] = useState(false);
  const [showUpgradeFlow, setShowUpgradeFlow] = useState(false);

  useEffect(() => {
    const refreshPlan = () => {
      setIsPro(window.localStorage.getItem(FRONTEND_PLAN_KEY) === "true");
    };

    refreshPlan();

    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === FRONTEND_PLAN_KEY) refreshPlan();
    };
    const onPlanUpdated = (event: Event) => {
      const detail = (event as CustomEvent<{ isPro?: boolean }>).detail;
      if (typeof detail?.isPro === "boolean") {
        setIsPro(detail.isPro);
        window.localStorage.setItem(FRONTEND_PLAN_KEY, String(detail.isPro));
      } else {
        refreshPlan();
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("clyrion:subscription-updated", onPlanUpdated);
    window.addEventListener("focus", refreshPlan);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("clyrion:subscription-updated", onPlanUpdated);
      window.removeEventListener("focus", refreshPlan);
    };
  }, []);

  const openUpgradeFlow = () => setShowUpgradeFlow(true);

  return (
    <ClyrionApp section="code" children={<>
      <CodeRoute
        isPro={isPro}
        editorScreen={<CodeWorkspace />}
        onUpgrade={openUpgradeFlow}
      />
      {showUpgradeFlow && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/45 p-5" role="dialog" aria-modal="true" aria-labelledby="code-upgrade-title">
          <section className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-6 text-neutral-900 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="code-upgrade-title" className="text-xl font-semibold">Clyrion Pro</h2>
                <p className="mt-2 text-sm leading-6 text-neutral-500">
                  The upgrade checkout is not connected yet. This frontend gate is ready to connect to your subscription flow.
                </p>
              </div>
              <button type="button" onClick={() => setShowUpgradeFlow(false)} className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100" aria-label="Close upgrade dialog">×</button>
            </div>
            <button type="button" onClick={() => setShowUpgradeFlow(false)} className="mt-6 w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm font-medium hover:bg-neutral-50">
              Back to Code
            </button>
          </section>
        </div>
      )}
    </>} />
  );
}
