"use client";

import AuthGuard from "../components/AuthGuard";
import ClyrionApp from "../components/ClyrionApp";

export default function WorkspacePage() {
  return (
    <AuthGuard>
      <ClyrionApp section="workspace" />
    </AuthGuard>
  );
}
