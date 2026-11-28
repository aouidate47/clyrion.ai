"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Bot, Code2, MessageCircle, PenTool } from "lucide-react";

const tabs = [
  { href: "/chat", label: "Chat", Icon: MessageCircle },
  { href: "/code", label: "Code", Icon: Code2 },
  { href: "/design", label: "Design", Icon: PenTool },
  { href: "/agents", label: "Agents", Icon: Bot },
] as const;

export default function GlassTabBar() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const updateKeyboardState = () => {
      const activeElement = document.activeElement;
      const isEditing =
        activeElement instanceof HTMLInputElement ||
        activeElement instanceof HTMLTextAreaElement ||
        (activeElement instanceof HTMLElement && activeElement.isContentEditable);
      const viewportShrunk = window.innerHeight - viewport.height > 150;
      setKeyboardOpen(isEditing && viewportShrunk);
    };

    viewport.addEventListener("resize", updateKeyboardState);
    updateKeyboardState();

    return () => viewport.removeEventListener("resize", updateKeyboardState);
  }, []);

  if (keyboardOpen) return null;

  return (
    <nav
      aria-label="Main navigation"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-6 pb-[calc(env(safe-area-inset-bottom)+8px)] md:hidden"
    >
      <div className="pointer-events-auto flex h-[58px] w-full items-center rounded-[29px] border border-[rgba(74,52,31,0.14)] bg-[rgba(251,247,239,0.82)] p-1 shadow-[0_10px_32px_rgba(74,52,31,0.12)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-[rgba(20,20,20,0.72)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
        {tabs.map(({ href, label, Icon }) => {
          const active = pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[24px] px-1 py-1 font-['Inter',sans-serif] text-[11px] font-semibold leading-none transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#30271F] dark:focus-visible:outline-white ${active ? "text-[#30271F] dark:text-white" : "text-[rgba(48,39,31,0.58)] dark:text-white/55"}`}
            >
              {active && (
                <motion.span
                  layoutId="tab-capsule"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-[24px] border border-[#B41F1F]/35 bg-[#B41F1F]/10 dark:border-[#E5524B]/50 dark:bg-[#AC201C]/35"
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 400, damping: 34 }
                  }
                />
              )}
              <Icon className="relative z-10 shrink-0" size={24} strokeWidth={1.8} aria-hidden="true" />
              <span className="relative z-10 max-w-full truncate">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
