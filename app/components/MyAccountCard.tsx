"use client";

// app/my-account/page.tsx
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../../lib/auth";

type Row = { label: string; icon: string; value?: string; href?: string };

const ICONS: Record<string, string> = {
  profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  billing: "M3 6h18v12H3zM3 10h18M7 15h4",
  bell: "M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0",
  reflect: "M5 15a7 7 0 0 1 14 0M3 15h18M7 19h10",
  moon: "M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10Z",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM10 11h4v4h-4z",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  sliders: "M4 8h6M14 8h6M4 16h10M18 16h2M12 5v6M16 13v6",
  apps: "M4 4h7v7H4zM4 14h7v7H4zM14 14h7v7h-7zM16 3h5v5h-5z",
  voice: "M4 11v2M8 8v8M12 5v14M16 8v8M20 11v2",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  phone: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM3 9v6M21 9v6",
  palette: "M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2s0-2 1.5-2h2a3 3 0 0 0 3-3c0-5-4-11-8-11Z",
  out: "M9 4H5v16h4M16 8l4 4-4 4M20 12H9",
  ext: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  file: "M6 3h8l4 4v14H6z",
  info: "M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
  close: "M6 6l12 12M18 6L6 18",
  chevron: "M9 6l6 6-6 6",
  select: "M8 9l4-4 4 4M8 15l4 4 4-4",
};

function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

const ACCOUNT: Row[] = [
  { label: "Profile", icon: "profile" },
  { label: "Billing", icon: "billing" },
  { label: "Notifications", icon: "bell" },
  { label: "Reflect", icon: "reflect" },
  { label: "Time and focus", icon: "moon" },
  { label: "Privacy", icon: "shield" },
  { label: "Shared links", icon: "link" },
];

const APP: Row[] = [
  { label: "Capabilities", icon: "sliders" },
  { label: "Connectors", icon: "apps" },
  { label: "Voice and dictation", icon: "voice" },
];

const INFO_LINKS = [
  { label: "Usage Policy", icon: "ext" },
  { label: "Consumer Terms", icon: "ext" },
  { label: "Privacy Policy", icon: "ext" },
  { label: "Licenses", icon: "file" },
];

export default function MyAccountPage({ onClose, initialTab = "Profile" }: { onClose: () => void; initialTab?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const closeRef = useRef(onClose);
  const pathnameRef = useRef(pathname);
  const [email, setEmail] = useState("");
  const [activeTab, setActiveTab] = useState(initialTab);
  const [notice, setNotice] = useState("");
  const [haptics, setHaptics] = useState(true);
  const [theme, setTheme] = useState("System");
  const [openLinks, setOpenLinks] = useState("Default browser");
  const [infoOpen, setInfoOpen] = useState(false);

  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => onAuthStateChanged(auth, user => setEmail(user?.email ?? "")), []);
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") closeRef.current(); };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previous; document.removeEventListener("keydown", onKey); };
  }, []);
  useEffect(() => { if (pathnameRef.current !== pathname) { pathnameRef.current = pathname; closeRef.current(); } }, [pathname]);

  const navRow = (r: Row, i: number, arr: Row[]) => (
    <button key={r.label} type="button" role="tab" aria-selected={activeTab === r.label} className={`row ${activeTab === r.label ? "is-active" : ""}`} onClick={() => { setActiveTab(r.label); setNotice(`${r.label} selected`); }} style={i === arr.length - 1 ? { borderBottom: "none" } : undefined}>
      <Icon name={r.icon} />
      <span className="label">{r.label}</span>
      <span className="chev"><Icon name="chevron" size={18} /></span>
    </button>
  );

  const dialog = (
    <div className="account-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title">
    <main className="screen">
      <header className="top">
        <button className="round" aria-label="Close account card" onClick={onClose}><Icon name="close" /></button>
        <h1 id="account-title">My account</h1>
        <button className="round" aria-label="About" onClick={() => setInfoOpen((v) => !v)}>
          <Icon name="info" />
        </button>
      </header>

      {infoOpen && (
        <div className="popover" role="menu">
          <p className="version">Claude v1.261123.51 (45472006560)</p>
          <div className="sep" />
          {INFO_LINKS.map((l) => (
            <button type="button" key={l.label} className="pop-row" onClick={() => setNotice(`${l.label} information`)}><Icon name={l.icon} /> {l.label}</button>
          ))}
          <div className="sep" />
          <button type="button" className="pop-row" onClick={() => setNotice("Help and support") }><Icon name="ext" /> Help and support</button>
        </div>
      )}

      <section className="card profile">
        <div className="avatar">AA</div>
        <div>
          <div className="name">Personal workspace</div>
          <div className="muted">{email || "Signed in"} · Free</div>
        </div>
      </section>

      <section className="card upgrade">
        <h2>Get more Clyrion</h2>
        <p>Upgrade for more usage and capabilities</p>
        <button type="button" className="pill" onClick={() => { setActiveTab("Billing"); setNotice("Plan upgrades will be available when billing is connected."); }}>Upgrade</button>
      </section>

      <h3 className="group">Account</h3>
      <section className="card list">{ACCOUNT.map(navRow)}</section>

      <h3 className="group">App</h3>
      <section className="card list">
        {APP.map(navRow)}
        <label className="row">
          <Icon name="globe" />
          <span className="label">Open links in</span>
          <span className="select">
            <select value={openLinks} onChange={(e) => setOpenLinks(e.target.value)}>
              <option>Default browser</option>
              <option>In-app browser</option>
            </select>
            <Icon name="select" size={18} />
          </span>
        </label>
        <div className="row" style={{ borderBottom: "none" }}>
          <Icon name="phone" />
          <span className="label">Haptic feedback</span>
          <button
            role="switch"
            aria-checked={haptics}
            aria-label="Haptic feedback"
            className={`switch ${haptics ? "on" : ""}`}
            onClick={() => setHaptics((v) => !v)}
          >
            <span />
          </button>
        </div>
      </section>
      <p className="note">Links that open without asking, such as sources in Claude’s responses, also open outside the app.</p>

      <h3 className="group">Appearance</h3>
      <section className="card list">
        <label className="row" style={{ borderBottom: "none" }}>
          <Icon name="palette" />
          <span className="label">Theme</span>
          <span className="select">
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option>System</option>
              <option>Light</option>
              <option>Dark</option>
            </select>
            <Icon name="select" size={18} />
          </span>
        </label>
      </section>

      <button type="button" className="card signout" onClick={async () => { try { await signOut(auth); onClose(); router.replace("/login"); } catch (error) { console.error("Sign out failed", error); setNotice("Could not sign out. Try again."); } }}><Icon name="out" /> Sign out</button>
      {notice && <div className="account-notice" role="status">{notice}</div>}

      <style jsx>{`
        .account-overlay { position: fixed; inset: 0; z-index: 2147482000; pointer-events: auto; display: flex; align-items: center; justify-content: center; padding: 28px; background: rgba(0,0,0,.68); backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px); }
        .account-modal { width: min(860px, 100%); max-height: min(88vh, 900px); overflow: hidden; border: 1px solid rgba(255,255,255,.1); border-radius: 18px; background: #121212; box-shadow: 0 30px 100px rgba(0,0,0,.58); pointer-events: auto; }
        .screen { display: block; width: 100%; max-width: none; max-height: min(88vh, 900px); overflow-y: auto; overscroll-behavior: contain; margin: 0; padding: 24px 28px 30px; background: #121212; color: #f2f2f2; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; position: relative; }
        .group { display: block; }
        .top { position: sticky; top: -24px; z-index: 8; padding: 2px 0 16px; background: #121212; }
        .profile,.upgrade { margin-bottom: 2px; }
        .list { min-width: 0; }
        .row { min-height: 58px; }
        .row .label { font-size: 14px; }
        .note { font-size: 12px; }
        .signout { margin-top: 8px; }
        @media (max-width: 700px) { .account-overlay { align-items: flex-end; padding: 0; } .account-modal { width: 100%; max-height: 96dvh; border-radius: 22px 22px 0 0; } .screen { max-height: 96dvh; padding: 18px 16px max(24px, env(safe-area-inset-bottom)); } .top { top: -18px; margin-bottom: 18px; padding-bottom: 12px; } .group { margin-top: 20px; } .row { min-height: 48px; padding: 12px 4px; gap: 12px; } .row .label { font-size: 14px; } .profile { margin-bottom: 14px; } .card { border-radius: 16px; } }
        @media (prefers-reduced-motion: no-preference) { .account-modal { animation: account-card-in .18s ease-out; } @keyframes account-card-in { from { opacity: 0; transform: translateY(10px) scale(.985); } to { opacity: 1; transform: translateY(0) scale(1); } } }
        .top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
        h1 { font-size: 18px; font-weight: 600; margin: 0; }
        .round { width: 44px; height: 44px; border-radius: 50%; border: 1px solid #333; background: #1f1f1f; color: inherit; display: grid; place-items: center; cursor: pointer; }
        .card { background: #1f1f1f; border-radius: 22px; margin-bottom: 16px; }
        .profile { display: flex; gap: 16px; align-items: center; padding: 18px 20px; }
        .avatar { width: 48px; height: 48px; border-radius: 50%; background: #333; display: grid; place-items: center; font-weight: 600; font-size: 14px; }
        .name { font-size: 17px; }
        .muted { color: #8b8b8b; font-size: 14px; margin-top: 2px; }
        .upgrade { padding: 20px; }
        .upgrade h2 { font-size: 18px; margin: 0 0 4px; }
        .upgrade p { margin: 0 0 16px; font-size: 16px; }
        .pill { background: #f2f2f2; color: #111; border: 0; border-radius: 999px; padding: 12px 28px; font-size: 17px; font-weight: 500; cursor: pointer; }
        .group { color: #8b8b8b; font-size: 15px; font-weight: 400; margin: 24px 0 8px 20px; }
        .list { padding: 0 20px; }
        .row { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 52px; padding: 13px 4px; background: none; border: 0; border-bottom: 1px solid #343434; color: inherit; font: inherit; text-align: left; cursor: pointer; border-radius: 8px; }
        .row:hover { background: rgba(255,255,255,.045); }
        .row.is-active { background: rgba(200,32,43,.12); color: #fff; }
        .row .label { flex: 1; min-width: 0; font-size: 15px; line-height: 1.35; }
        .row>svg { flex: 0 0 22px; width: 22px; height: 22px; }
        .chev { flex: 0 0 18px; align-items: center; }
        .chev { color: #8b8b8b; display: flex; }
        .select { display: flex; align-items: center; gap: 4px; color: #8b8b8b; }
        .select select { appearance: none; background: none; border: 0; color: inherit; font: inherit; font-size: 16px; text-align: right; cursor: pointer; }
        .select select option { color: #111; }
        .switch { width: 58px; height: 34px; border-radius: 999px; border: 0; background: #444; padding: 3px; cursor: pointer; display: flex; align-items: center; transition: background .15s; }
        .switch span { width: 28px; height: 28px; border-radius: 50%; background: #fff; transition: transform .15s; }
        .switch.on { background: #2a7de1; }
        .switch.on span { transform: translateX(24px); }
        .note { color: #8b8b8b; font-size: 14px; margin: -4px 20px 0; line-height: 1.4; }
        .signout { display: flex; align-items: center; gap: 16px; width: 100%; padding: 20px; border: 0; color: #ff7b7b; font: inherit; font-size: 17px; margin-top: 32px; cursor: pointer; }
        .popover { position: absolute; top: 76px; right: 20px; width: min(290px, calc(100% - 32px)); background: #242424; border: 1px solid #3a3a3a; border-radius: 16px; padding: 10px 8px; z-index: 12; box-shadow: 0 12px 40px rgba(0,0,0,.5); }
        .account-notice { position: sticky; bottom: 8px; margin: 10px auto 0; width: fit-content; max-width: 100%; padding: 10px 14px; border: 1px solid rgba(255,255,255,.1); border-radius: 10px; background: #282828; color: #eee; font-size: 12px; text-align: center; }
        .version { margin: 4px 16px 12px; font-size: 17px; line-height: 1.4; }
        .sep { height: 1px; background: #3a3a3a; margin: 4px 16px; }
        .pop-row { display: flex; align-items: center; gap: 14px; width: 100%; padding: 12px 16px; background: none; border: 0; color: inherit; font: inherit; font-size: 17px; cursor: pointer; text-align: left; }
      `}</style>
    </main>
      </section>
    </div>
  );
  return typeof document !== "undefined" ? createPortal(dialog, document.body) : null;
}