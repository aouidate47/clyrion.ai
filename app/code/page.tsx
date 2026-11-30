"use client";

import AuthGuard from "../components/AuthGuard";
import ClyrionApp from "../components/ClyrionApp";

export default function ClyCodePage() {
  return (
    <AuthGuard>
      <ClyrionApp section="code" />
    </AuthGuard>
  );
}
