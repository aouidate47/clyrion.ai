"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../../lib/auth";

type MenuAction = "help" | "learn-more" | "apps" | "api-keys";
type ThemeChoice = "system" | "light" | "dark";
type Props = {
  onSettings: (tab?: string) => void;
  onAction: (action: MenuAction) => void;
};

const MENU_ICONS: Record<string, string> = {
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4.8 10.2l-1.5-1 1.4-2.5 1.8.6a7 7 0 0 1 1.4-.8l.3-1.9h3l.4 1.9a7 7 0 0 1 1.4.8l1.8-.6 1.4 2.5-1.5 1a7 7 0 0 1 0 1.6l1.5 1-1.4 2.5-1.8-.6a7 7 0 0 1-1.4.8l-.4 1.9h-3l-.3-1.9a7 7 0 0 1-1.4-.8l-1.8.6-1.4-2.5 1.5-1a7 7 0 0 1 0-1.6Z",
  language: "M4 5h16M12 3v2m-5 0c0 6 4 10 9 12M19 5c0 4-2 7-5 9M5 20l5-11 5 11m-8-4h6",
  help: "M9.5 9a2.7 2.7 0 1 1 4.7 1.8c-1.4 1.3-2.2 1.6-2.2 3.2M12 17.5h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  learn: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9.5 9a2.6 2.6 0 1 1 4.6 1.7c-1.3 1.2-2.1 1.6-2.1 3.1M12 17.5h.01",
  upgrade: "M12 3v12m-5-5 5 5 5-5M5 21h14",
  apps: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  key: "M7 14a4 4 0 1 1 3.8-5.2L21 8v4h-3v3h-3v-3h-3.2A4 4 0 0 1 7 14Z",
  logout: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  chevron: "m9 6 6 6-6 6",
  back: "m15 6-6 6 6 6",
};

function MenuIcon({ name }: { name: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={MENU_ICONS[name]} /></svg>;
}

export default function AccountProfileMenu({ onSettings, onAction }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [submenu, setSubmenu] = useState<"language" | "learn" | null>(null);
  const [email, setEmail] = useState("");
  const [language, setLanguage] = useState("English");
  const [position, setPosition] = useState({ left: 12, bottom: 80, width: 280 });
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>("system");

  useEffect(() => onAuthStateChanged(auth, user => setEmail(user?.email ?? "")), []);
  useEffect(() => { const saved = window.localStorage.getItem("clyrion-theme"); if (saved === "system" || saved === "light" || saved === "dark") setThemeChoice(saved); }, []);
  useEffect(() => { setOpen(false); setSubmenu(null); }, [pathname]);

  const measure = () => {
    const trigger = triggerRef.current;
    const rect = trigger?.getBoundingClientRect();
    if (!rect || !trigger) return;
    const sidebar = trigger.closest(".cl-sidebar") as HTMLElement | null;
    const sidebarRect = sidebar?.getBoundingClientRect();
    const measuredWidth = sidebarRect && sidebarRect.width > 180 ? sidebarRect.width : 280;
    const width = Math.min(measuredWidth, window.innerWidth - 16);
    const anchorLeft = sidebarRect && sidebarRect.width > 180 ? sidebarRect.left : rect.left;
    const left = Math.max(8, Math.min(anchorLeft, window.innerWidth - width - 8));
    const menuHeight = Math.min(window.innerHeight * 0.72, 620);
    const bottom = rect.top < menuHeight + 24 ? 12 : Math.max(8, window.innerHeight - rect.top + 8);
    setPosition({ left, bottom, width });
  };

  useEffect(() => {
    if (!open) return;
    measure();
    const onResize = () => measure();
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) {
        setOpen(false);
        setSubmenu(null);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); setSubmenu(null); triggerRef.current?.focus(); }
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => { setOpen(false); setSubmenu(null); };
  const changeTheme = (choice: ThemeChoice) => {
    setThemeChoice(choice);
    window.localStorage.setItem("clyrion-theme", choice);
    const effective = choice === "system" ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : choice;
    document.documentElement.dataset.theme = effective;
    document.documentElement.style.colorScheme = effective;
    window.dispatchEvent(new CustomEvent("clyrion-theme-change", { detail: choice }));
  };
  const settings = (tab?: string) => { close(); onSettings(tab); };
  const action = (name: MenuAction) => { close(); onAction(name); };

  const menu = typeof document !== "undefined" && open ? createPortal(
    <div className="clyrion-profile-menu-layer">
      <div ref={menuRef} className="clyrion-profile-menu" role="menu" style={{ left: position.left, bottom: position.bottom, width: position.width }}>
        {submenu ? <>
          <button className="clyrion-menu-row clyrion-menu-back" role="menuitem" onClick={() => setSubmenu(null)}><MenuIcon name="back" /><span>{submenu === "language" ? "Language" : "Learn more"}</span></button>
          <div className="clyrion-menu-divider" />
          {submenu === "language" ? ["English", "Français", "العربية"].map(item => <button key={item} className="clyrion-menu-row" role="menuitemradio" aria-checked={language === item} onClick={() => { setLanguage(item); close(); }}><span className="clyrion-menu-check">{language === item ? "✓" : ""}</span><span>{item}</span></button>) : <>
            <button className="clyrion-menu-row" role="menuitem" onClick={() => action("learn-more")}>About Clyrion</button>
            <button className="clyrion-menu-row" role="menuitem" onClick={() => action("learn-more")}>What's new</button>
            <button className="clyrion-menu-row" role="menuitem" onClick={() => action("learn-more")}>Privacy and terms</button>
          </>}
        </> : <>
          {email && <div className="clyrion-menu-email" title={email}>{email}</div>}
          <button className="clyrion-menu-row" role="menuitem" onClick={() => settings("Profile")}><MenuIcon name="settings" /><span>Settings</span></button>
          <button className="clyrion-menu-row" role="menuitem" onClick={() => setSubmenu("language")}><MenuIcon name="language" /><span>Language</span><small>{language}</small><MenuIcon name="chevron" /></button>
          <button className="clyrion-menu-row" role="menuitem" onClick={() => action("help")}><MenuIcon name="help" /><span>Get help</span></button>
          <button className="clyrion-menu-row" role="menuitem" onClick={() => setSubmenu("learn")}><MenuIcon name="learn" /><span>Learn more</span><MenuIcon name="chevron" /></button>
          <div className="clyrion-menu-divider" />
          <button className="clyrion-menu-row" role="menuitem" onClick={() => settings("Billing")}><MenuIcon name="upgrade" /><span>Upgrade plan</span></button>
          <button className="clyrion-menu-row" role="menuitem" onClick={() => action("apps")}><MenuIcon name="apps" /><span>Get apps and extensions</span></button>
          <div className="clyrion-menu-divider" />
          <button className="clyrion-menu-row" role="menuitem" onClick={() => action("api-keys")}><MenuIcon name="key" /><span>Get API keys</span><MenuIcon name="external" /></button>
          <div className="clyrion-menu-divider" />
          <div className="clyrion-menu-section-title">Appearance</div>
          <div className="clyrion-theme-options" role="group" aria-label="Appearance theme">
            {(["system", "light", "dark"] as ThemeChoice[]).map(choice => <button key={choice} type="button" className={`clyrion-theme-option ${themeChoice === choice ? "is-selected" : ""}`} aria-pressed={themeChoice === choice} onClick={() => changeTheme(choice)}><span>{choice === "system" ? "System" : choice === "light" ? "Light" : "Dark"}</span><span className="clyrion-theme-check">{themeChoice === choice ? "✓" : ""}</span></button>)}
          </div>
          <div className="clyrion-menu-divider" />
          <button className="clyrion-menu-row clyrion-menu-logout" role="menuitem" onClick={async () => { close(); try { await signOut(auth); router.replace("/login"); } catch (error) { console.error("Sign out failed", error); } }}><MenuIcon name="logout" /><span>Sign out</span></button>
        </>}
      </div>
      <style jsx>{`
        .clyrion-profile-menu-layer { position: fixed; inset: 0; z-index: 2147483000; pointer-events: none; }
        .clyrion-profile-menu { position: fixed; z-index: 2147483001; pointer-events: auto; max-height: min(72dvh, 620px); overflow-y: auto; overscroll-behavior: contain; padding: 7px; border: 1px solid rgba(255,255,255,.11); border-radius: 15px; background: #1b1b1b; color: #f4f4f4; box-shadow: 0 18px 58px rgba(0,0,0,.58); font: 14px/1.35 "DM Sans", system-ui, sans-serif; }
        .clyrion-menu-email { padding: 10px 11px 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: rgba(255,255,255,.48); font-size: 12px; }
        .clyrion-menu-row { display: flex; align-items: center; gap: 11px; width: 100%; min-height: 44px; padding: 0 11px; border: 0; border-radius: 9px; background: transparent; color: rgba(255,255,255,.88); text-align: left; font: inherit; cursor: pointer; }
        .clyrion-menu-row:hover,.clyrion-menu-row:focus-visible { outline: none; background: rgba(255,255,255,.075); color: #fff; }\n        .clyrion-menu-row:active { background: rgba(255,255,255,.12); }
        .clyrion-menu-row :global(svg) { width: 17px; height: 17px; flex: 0 0 17px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; opacity: .78; }
        .clyrion-menu-row span { min-width: 0; flex: 1; }
        .clyrion-menu-row small { color: rgba(255,255,255,.42); font-size: 11px; }
        .clyrion-menu-divider { height: 1px; margin: 6px 5px; background: rgba(255,255,255,.09); }
        .clyrion-menu-logout { color: #f08a8f; }
        .clyrion-menu-section-title { padding: 8px 11px 5px; color: rgba(255,255,255,.45); font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; }
        .clyrion-theme-options { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 4px; padding: 2px 4px 5px; }
        .clyrion-theme-option { display: flex; align-items: center; justify-content: center; gap: 5px; min-width: 0; min-height: 36px; padding: 0 6px; border: 1px solid rgba(255,255,255,.08); border-radius: 8px; background: rgba(255,255,255,.035); color: rgba(255,255,255,.68); font: inherit; font-size: 11px; cursor: pointer; }
        .clyrion-theme-option:hover { background: rgba(255,255,255,.08); color: #fff; }
        .clyrion-theme-option.is-selected { border-color: rgba(200,32,43,.5); background: rgba(200,32,43,.14); color: #fff; }
        .clyrion-theme-check { color: #e45b55; font-size: 10px; }
        .clyrion-menu-back { font-weight: 600; }
        .clyrion-menu-check { flex: 0 0 17px !important; width: 17px; color: #d34b52; }
        @media (max-width: 480px) { .clyrion-profile-menu { max-height: min(70dvh, 560px); } }
      `}</style>
    </div>,
    document.body
  ) : null;

  return <>
    <button ref={triggerRef} type="button" className="cl-profile" aria-label="My profile" title="My profile" aria-haspopup="menu" aria-expanded={open} onClick={() => { setOpen(value => !value); setSubmenu(null); }}>{/* keep the sidebar profile's existing visual structure */}<span className="cl-avatar" aria-hidden="true">U</span><span><b>My profile</b><small>Account settings</small></span></button>
    {menu}
  </>;
}
