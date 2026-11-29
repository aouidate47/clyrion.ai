"use client";

import type { ReactNode } from "react";

type UpgradeGateProps = {
  onUpgrade: () => void;
};

export function UpgradeGate({ onUpgrade }: UpgradeGateProps) {
  return (
    <main className="flex min-h-[calc(100dvh-80px)] items-center justify-center px-5 py-10">
      <section className="w-full max-w-xl rounded-3xl border border-black/10 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#AC201C]/10 text-[#AC201C]">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M12 3 14.7 8.5 21 9.4l-4.5 4.3 1.1 6.2L12 17l-5.6 2.9 1.1-6.2L3 9.4l6.3-.9L12 3Z" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#AC201C]">Cly Code · Pro</p>
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">Build without limits.</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-neutral-500">
          Cly Code is part of Clyrion Pro. Upgrade to unlock the coding workspace and continue building.
        </p>
        <button
          type="button"
          onClick={onUpgrade}
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#AC201C] px-6 text-sm font-semibold text-white transition hover:bg-[#921b17] focus:outline-none focus:ring-2 focus:ring-[#AC201C]/40 focus:ring-offset-2"
        >
          Upgrade to Pro
        </button>
      </section>
    </main>
  );
}

type CodeRouteProps = {
  isPro: boolean;
  editorScreen: ReactNode;
  onUpgrade: () => void;
};

export function CodeRoute({ isPro, editorScreen, onUpgrade }: CodeRouteProps) {
  if (isPro) return <>{editorScreen}</>;
  return <UpgradeGate onUpgrade={onUpgrade} />;
}
