"use client";

import ClyrionApp from "./components/ClyrionApp";
import GlassTabBar from "./components/GlassTabBar";

export default function HomePage() {
  return (
    <div className="relative h-dvh min-h-0 w-full">
      <ClyrionApp section="workspace" />
      <GlassTabBar />
    </div>
  );
}
