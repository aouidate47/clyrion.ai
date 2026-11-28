"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { Bot, Code2, MessageCircle, PenTool } from "lucide-react";

type MobileBottomNavProps = {
  /** Show a small notification dot on CLY Agents. */
  showAgentsBadge?: boolean;
};

const tabs = [
  { label: "CLY Chat", href: "/chat", icon: MessageCircle },
  { label: "CLY Code", href: "/code", icon: Code2 },
  { label: "CLY Design", href: "/design", icon: PenTool },
  { label: "CLY Agents", href: "/agents", icon: Bot },
] as const;

export default function MobileBottomNav({ showAgentsBadge = false }: MobileBottomNavProps) {
  const pathname = usePathname();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const activeIndex = Math.max(0, tabs.findIndex((tab) =>
    tab.href === "/chat" ? pathname === "/chat" || pathname === "/workspace" : pathname?.startsWith(tab.href)
  ));

  useEffect(() => {
    const checkKeyboard = () => {
      const focused = document.activeElement;
      const editable = focused instanceof HTMLElement &&
        (focused.matches("input, textarea, select") || focused.isContentEditable);
      const viewport = window.visualViewport;
      setKeyboardOpen(Boolean(editable && viewport && window.innerHeight - viewport.height > 120));
    };
    const onFocusOut = () => window.setTimeout(checkKeyboard, 80);
    document.addEventListener("focusin", checkKeyboard);
    document.addEventListener("focusout", onFocusOut);
    window.visualViewport?.addEventListener("resize", checkKeyboard);
    window.addEventListener("resize", checkKeyboard);
    checkKeyboard();
    return () => {
      document.removeEventListener("focusin", checkKeyboard);
      document.removeEventListener("focusout", onFocusOut);
      window.visualViewport?.removeEventListener("resize", checkKeyboard);
      window.removeEventListener("resize", checkKeyboard);
    };
  }, []);

  if (keyboardOpen) return null;

  return (
    <nav className="cly-mobile-tabbar" aria-label="Main navigation">
      <div className="cly-mobile-tabbar-inner" style={{ "--cly-tab-index": activeIndex } as CSSProperties}>
        <span className="cly-mobile-tabbar-active" aria-hidden="true" />
        {tabs.map((tab, index) => {
          const Icon = tab.icon;
          const selected = index === activeIndex;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`cly-mobile-tab${selected ? " is-active" : ""}`}
              role="tab"
              aria-label={tab.label}
              aria-selected={selected}
              aria-current={selected ? "page" : undefined}
              title={tab.label}
              onClick={() => {
                if ("vibrate" in navigator) navigator.vibrate?.(8);
              }}
            >
              <span className="cly-mobile-tab-icon">
                <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
                {index === 3 && showAgentsBadge && <span className="cly-mobile-tab-badge" aria-label="New activity" />}
              </span>
              <span className="cly-mobile-tab-label">{tab.label}</span>
            </Link>
          );
        })}
      </div>
      <style jsx>{`
        .cly-mobile-tabbar{
          display:none;
          position:fixed;
          z-index:999;
          left:16px;
          right:16px;
          bottom:calc(env(safe-area-inset-bottom, 0px) + 8px);
          height:72px;
          padding:0;
          border:1px solid rgba(255,255,255,.8);
          border-radius:36px;
          background:rgba(255,255,255,.65);
          -webkit-backdrop-filter:blur(60px) saturate(175%);
          backdrop-filter:blur(60px) saturate(175%);
          box-shadow:0 12px 30px rgba(172,32,28,.15), inset 0 1px 0 rgba(255,255,255,.72);
          color:#6B5755;
        }
        .cly-mobile-tabbar-inner{
          position:relative;
          display:flex;
          align-items:stretch;
          width:100%;
          height:100%;
          padding:6px 8px;
          isolation:isolate;
        }
        .cly-mobile-tabbar-active{
          position:absolute;
          z-index:-1;
          top:6px;
          bottom:6px;
          left:8px;
          width:calc((100% - 16px) / 4);
          border-radius:28px;
          background:rgba(172,32,28,.10);
          transform:translateX(calc(var(--cly-tab-index, 0) * 100%));
          transition:transform .48s cubic-bezier(.34,1.56,.64,1);
          will-change:transform;
        }
        .cly-mobile-tab{
          position:relative;
          display:flex;
          flex:1 1 25%;
          min-width:0;
          min-height:44px;
          align-items:center;
          justify-content:center;
          flex-direction:column;
          gap:3px;
          border-radius:28px;
          color:#6B5755;
          text-decoration:none;
          -webkit-tap-highlight-color:transparent;
          outline-offset:-3px;
        }
        .cly-mobile-tab.is-active{color:#AC201C}
        .cly-mobile-tab-icon{
          position:relative;
          display:grid;
          place-items:center;
          width:28px;
          height:28px;
          flex:0 0 28px;
        }
        .cly-mobile-tab-label{
          display:block;
          max-width:100%;
          overflow:hidden;
          text-overflow:ellipsis;
          white-space:nowrap;
          font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
          font-size:11px;
          line-height:14px;
          font-weight:600;
          letter-spacing:-.01em;
        }
        .cly-mobile-tab-badge{
          position:absolute;
          top:0;
          right:-1px;
          width:7px;
          height:7px;
          border-radius:50%;
          background:#AC201C;
          box-shadow:0 0 0 2px rgba(255,255,255,.9);
        }
        @media(max-width:767px){.cly-mobile-tabbar{display:block}}
        @media(prefers-reduced-motion:reduce){.cly-mobile-tabbar-active{transition:none}}
      `}</style>
    </nav>
  );
}
