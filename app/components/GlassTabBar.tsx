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
  const [inputFocused, setInputFocused] = useState(false);

  useEffect(() => {
    const viewport = window.visualViewport;
    const updateKeyboardState = () => {
      const activeElement = document.activeElement;
      const isEditing =
        activeElement instanceof HTMLInputElement ||
        activeElement instanceof HTMLTextAreaElement ||
        (activeElement instanceof HTMLElement && activeElement.isContentEditable);
      const viewportShrunk = !!viewport && window.innerHeight - viewport.height > 150;
      setKeyboardOpen(isEditing && viewportShrunk);
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      setInputFocused(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || (target instanceof HTMLElement && target.isContentEditable));
    };
    const onFocusOut = () => window.setTimeout(() => {
      const target = document.activeElement;
      setInputFocused(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || (target instanceof HTMLElement && target.isContentEditable));
      updateKeyboardState();
    }, 0);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    viewport?.addEventListener("resize", updateKeyboardState);
    updateKeyboardState();

    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      viewport?.removeEventListener("resize", updateKeyboardState);
    };
  }, []);

  const hidden = keyboardOpen || inputFocused;

  return (
    <motion.nav
      aria-label="Main navigation"
      aria-hidden={hidden}
      className="cl-mobile-tab-bar pointer-events-none fixed inset-x-0 bottom-0 z-50 px-6 pb-[calc(env(safe-area-inset-bottom)+8px)] md:hidden"
      initial={false}
      animate={hidden ? { y: "120%", opacity: 0 } : { y: 0, opacity: 1 }}
      transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: hidden ? "none" : "auto" }}
    >
      <div className="pointer-events-auto flex h-[58px] w-full items-center rounded-[29px] border border-[rgba(74,52,31,0.14)] bg-[#EEE5D7] p-1 shadow-[0_10px_32px_rgba(74,52,31,0.12)] backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-[rgba(20,20,20,0.72)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
        {tabs.map(({ href, label, Icon }) => {
          const active = href === "/chat" ? pathname === "/" || pathname.startsWith("/chat") : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[24px] px-1 py-1 font-['Inter',sans-serif] text-[11px] font-semibold leading-none transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#30271F] dark:focus-visible:outline-white ${active ? "text-[#30271F] dark:text-white" : "text-[#5A4938] dark:text-white/65"}`}
            >
              {active && (
                <motion.span
                  layoutId="tab-capsule"
                  aria-hidden="true"
                  className="cl-mobile-tab-active absolute inset-0 rounded-[24px] border border-[rgba(116,86,57,0.18)] bg-[linear-gradient(145deg,rgba(255,255,255,0.78),rgba(238,229,215,0.68))] shadow-[inset_0_1px_1px_rgba(255,255,255,0.88),0_2px_8px_rgba(92,66,42,0.08)] backdrop-blur-md dark:border-white/15 dark:bg-[linear-gradient(145deg,rgba(150,150,150,0.24),rgba(70,70,70,0.36))] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.12),0_2px_10px_rgba(0,0,0,0.2)]"
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 400, damping: 34 }
                  }
                />
              )}
              <Icon className="relative z-10 shrink-0 text-[#B41F1F] dark:text-[#E5524B]" size={24} strokeWidth={1.8} aria-hidden="true" />
              <span className="relative z-10 max-w-full truncate">{label}</span>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}
