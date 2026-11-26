"use client";

import Link from "next/link";
import { useEffect, useState, type ComponentType, type ReactNode, type SVGProps } from "react";

type Section = "workspace" | "chat" | "automation" | "models" | "agents";
type Message = { role: "user" | "assistant"; text: string };

function getFounderGreeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "good morning founder";
  if (hour >= 12 && hour < 18) return "good afternoon founder";
  if (hour >= 18 && hour < 22) return "good evening founder";
  return "hello, night owl";
}

/* -------------------------------------------------------------------------- */
/*  Clyrion product icons (same set as the home page / Products menu)          */
/* -------------------------------------------------------------------------- */

type IconProps = SVGProps<SVGSVGElement>;

const svgProps = (props: IconProps): IconProps => ({
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  ...props,
});

function AutomationIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <circle cx="10" cy="24" r="4.5" />
      <circle cx="38" cy="11" r="4.5" />
      <circle cx="38" cy="37" r="4.5" />
      <path d="M14.5 24H21" />
      <path d="M21 24c6 0 6-13 12.5-13M21 24c6 0 6 13 12.5 13" />
      <circle cx="21" cy="24" r="2.6" fill="currentColor" />
    </svg>
  );
}

function ModelsIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <path d="M24 6l16 8-16 8-16-8z" fill="currentColor" fillOpacity=".25" />
      <path d="M8 22l16 8 16-8" />
      <path d="M8 30l16 8 16-8" />
    </svg>
  );
}

function AgentsIcon(props: IconProps) {
  return (
    <svg {...svgProps(props)}>
      <rect x="9" y="16" width="30" height="23" rx="8" fill="currentColor" fillOpacity=".25" />
      <path d="M24 16v-5" />
      <circle cx="24" cy="8" r="2.6" fill="currentColor" />
      <rect x="3.5" y="24" width="5.5" height="8" rx="2.2" />
      <rect x="39" y="24" width="5.5" height="8" rx="2.2" />
      <circle cx="18" cy="26" r="2.2" fill="currentColor" />
      <circle cx="30" cy="26" r="2.2" fill="currentColor" />
      <path d="M19 32.5q5 3 10 0" />
    </svg>
  );
}

const PRODUCT_ICONS: Record<string, ComponentType<IconProps>> = {
  automation: AutomationIcon,
  models: ModelsIcon,
  agents: AgentsIcon,
};

function NavIcon({ name }: { name: string }) {
  const ProductIcon = PRODUCT_ICONS[name];
  if (ProductIcon) {
    return (
      <span className="cl-icon" aria-hidden="true">
        <ProductIcon strokeWidth={3.4} />
      </span>
    );
  }

  const paths: Record<string, ReactNode> = {
    home: <><path d="M3 10.7 12 3l9 7.7" /><path d="M5 9.6V21h5v-6h4v6h5V9.6" /></>,
    chat: <path d="M21 11.6a8.4 8.4 0 0 1-9 8.4 9.7 9.7 0 0 1-3.3-.6L4 21l1.5-4.2A8.2 8.2 0 0 1 4 11.6 8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.6Z" />,
    settings: <><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1.9-1.1 1.8M12 17h.01" /></>,
  };

  return (
    <span className="cl-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {paths[name]}
      </svg>
    </span>
  );
}

/* -------------------------------------------------------------------------- */

const navigation: { id: Section; label: string; icon: string; href: string }[] = [
  { id: "workspace", label: "My workspace", icon: "home", href: "/workspace" },
  { id: "chat", label: "Chat", icon: "chat", href: "/chat" },
  { id: "automation", label: "Automation", icon: "automation", href: "/automation" },
  { id: "models", label: "Models", icon: "models", href: "/models" },
  { id: "agents", label: "Agents", icon: "agents", href: "/agents" },
];

const sectionData = {
  automation: {
    eyebrow: "CONNECTED WORKFLOWS",
    title: "Automation",
    description: "Connect your tools and turn repeatable tasks into workflows.",
    cards: [
      ["Gmail", "Turn incoming email into summaries, follow-ups and tasks.", "EMAIL"],
      ["Google Calendar", "Build workflows around meetings and your schedule.", "CALENDAR"],
      ["Google Drive", "Find, summarize and organize files across your drive.", "FILES"],
      ["GitHub", "Automate repository updates and issue workflows.", "DEVELOPMENT"],
      ["Notion", "Bring your team knowledge into connected workflows.", "KNOWLEDGE"],
      ["Explore integrations", "Connect the tools you already use with Clyrion.", "INTEGRATIONS"],
    ],
  },
  models: {
    eyebrow: "MODEL LIBRARY",
    title: "Models",
    description: "Choose the intelligence that fits the work. Compare providers and manage model access.",
    cards: [
      ["OpenAI", "GPT models for writing, reasoning, coding and analysis.", "PROVIDER"],
      ["Anthropic", "Claude models for long-form work, analysis and coding.", "PROVIDER"],
      ["Google", "Gemini models for multimodal tasks and research.", "PROVIDER"],
      ["Compare models", "Compare capabilities, context windows, speed and pricing.", "COMPARE"],
      ["API connections", "Manage provider access and your own API keys.", "SETTINGS"],
      ["Model preferences", "Choose default models for new conversations.", "PREFERENCES"],
    ],
  },
  agents: {
    eyebrow: "YOUR AI AGENTS",
    title: "Agents",
    description: "Create purpose-built assistants that can follow instructions and work with your tools.",
    cards: [
      ["Create an agent", "Give an agent a role, instructions and a clear goal.", "BUILD"],
      ["Research assistant", "Prepare an agent for structured research tasks.", "TEMPLATE"],
      ["Project assistant", "Keep project context and recurring work together.", "TEMPLATE"],
      ["Workflow agent", "Combine tools and steps into repeatable processes.", "AUTOMATION"],
      ["Scheduled tasks", "Plan recurring work with review and approval controls.", "SCHEDULE"],
      ["Agent activity", "Review runs, decisions and actions taken by agents.", "ACTIVITY"],
    ],
  },
};

export default function ClyrionApp({ section }: { section: Section }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [model] = useState("Gemini 3.7 Flash");
  const [notice, setNotice] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [greeting, setGreeting] = useState("good morning founder");

  useEffect(() => {
    const updateGreeting = () => setGreeting(getFounderGreeting());
    updateGreeting();
    const interval = window.setInterval(updateGreeting, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const isChatView = section === "workspace" || section === "chat";
  const page = isChatView ? null : sectionData[section];

  const startNewChat = () => {
    const nextSessionId = crypto.randomUUID();
    setSessionId(nextSessionId);
    window.localStorage.setItem("clyrion-session-id", nextSessionId);
    setMessages([]);
    setDraft("");
    setNotice("");
    setIsSending(false);
  };

  const sendMessage = async () => {
    const value = draft.trim();
    if (!value || isSending) return;

    const activeSessionId =
      sessionId ||
      window.localStorage.getItem("clyrion-session-id") ||
      crypto.randomUUID();

    setSessionId(activeSessionId);
    window.localStorage.setItem("clyrion-session-id", activeSessionId);
    setMessages((current) => [...current, { role: "user", text: value }]);
    setDraft("");
    setNotice("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: value, sessionId: activeSessionId }),
      });
      const data = await response.json();

      if (!response.ok || typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error(data.error || "Clyrion could not get a response. Please try again.");
      }

      if (typeof data.sessionId === "string" && data.sessionId) {
        setSessionId(data.sessionId);
        window.localStorage.setItem("clyrion-session-id", data.sessionId);
      }

      setMessages((current) => [...current, { role: "assistant", text: data.reply }]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong. Please try again.";
      setNotice(message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className={`cl-app ${collapsed ? "is-collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Lora:wght@500;600&display=swap');

        /* Tokens shared with the home-page 3D dashboard */
        .cl-app{--bg:#111111;--side:#0d0d0d;--panel:#171717;--line:rgba(255,255,255,.07);--text:#F1F1F1;--red:#B41F1F;--red2:#E45B55;--blush:#F2C7BD;display:flex;gap:12px;width:100%;height:100dvh;min-height:0;overflow:hidden;padding:12px;background:var(--bg);color:var(--text);font-family:"DM Sans",system-ui,sans-serif;font-size:14px}
        .cl-app *{box-sizing:border-box}
        .cl-app button{font-family:inherit;cursor:pointer}
        .cl-app h1,.cl-app h2,.cl-app strong.cl-serif{font-family:"Lora",Georgia,serif}

        /* Sidebar */
        .cl-sidebar{width:230px;flex:0 0 230px;position:sticky;top:12px;height:calc(100vh - 24px);display:flex;flex-direction:column;gap:4px;padding:12px 8px;overflow:auto;background:var(--side);border:1px solid rgba(255,255,255,.05);border-radius:16px;transition:width .2s,flex-basis .2s}
        .cl-app.is-collapsed .cl-sidebar{width:76px;flex-basis:76px}
        .cl-brand{display:flex;align-items:center;gap:10px;padding:4px 8px 12px;min-width:0}
        .cl-brand img{width:32px;height:32px;object-fit:contain;flex:none}
        .cl-brand strong{font:600 21px "Lora",Georgia,serif;color:#fff}
        .cl-collapse{margin-left:auto;width:28px;height:28px;border:0;border-radius:7px;background:transparent;color:rgba(255,255,255,.4);font-size:17px}
        .cl-collapse:hover{background:rgba(255,255,255,.06);color:rgba(255,255,255,.85)}
        .cl-new{height:42px;width:100%;display:flex;align-items:center;gap:10px;padding:0 12px;border:1px solid rgba(255,255,255,.08);border-radius:10px;background:rgba(255,255,255,.03);color:rgba(255,255,255,.85);font-size:13px;font-weight:500;text-align:left}
        .cl-new:hover{background:rgba(255,255,255,.06)}
        .cl-new .cl-plus{font-size:20px;line-height:1;color:var(--red2)}
        .cl-side-label{margin:18px 10px 6px;color:rgba(255,255,255,.3);font-size:10px;font-weight:700;letter-spacing:.14em}
        .cl-nav{display:flex;flex-direction:column;gap:4px}
        .cl-nav a,.cl-side-action{height:40px;width:100%;display:flex;align-items:center;gap:12px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:rgba(255,255,255,.5);text-decoration:none;font-size:13.5px;font-weight:500;text-align:left;transition:background .15s,color .15s}
        .cl-nav a:hover,.cl-side-action:hover{background:rgba(255,255,255,.04);color:rgba(255,255,255,.85)}
        .cl-nav a.active{background:rgba(255,255,255,.08);color:#fff}
        .cl-icon{width:18px;height:18px;flex:none;display:inline-grid;place-items:center}
        .cl-icon svg{width:18px;height:18px}
        .cl-recent{display:flex;flex-direction:column;gap:2px}
        .cl-recent button{height:34px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:rgba(255,255,255,.45);text-align:left;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .cl-recent button:hover{background:rgba(255,255,255,.04);color:rgba(255,255,255,.85)}
        .cl-side-bottom{margin-top:auto}
        .cl-side-footer{padding:8px 0;border-top:1px solid var(--line)}
        .cl-profile{display:flex;align-items:center;gap:10px;padding:10px;border:1px solid rgba(255,255,255,.06);border-radius:12px;background:rgba(255,255,255,.03)}
        .cl-avatar{width:32px;height:32px;flex:none;display:grid;place-items:center;border-radius:50%;background:linear-gradient(135deg,#B41F1F,#6d1313);color:#fff;font-size:11px;font-weight:600}
        .cl-profile b{display:block;color:rgba(255,255,255,.85);font-size:12px;font-weight:500}
        .cl-profile small{display:block;margin-top:2px;color:rgba(255,255,255,.4);font-size:11px}

        .cl-app.is-collapsed .cl-brand strong,.cl-app.is-collapsed .cl-collapse,.cl-app.is-collapsed .cl-new span:not(.cl-plus),.cl-app.is-collapsed .cl-side-label,.cl-app.is-collapsed .cl-nav a span:not(.cl-icon),.cl-app.is-collapsed .cl-side-action span:not(.cl-icon),.cl-app.is-collapsed .cl-recent,.cl-app.is-collapsed .cl-profile>div:not(.cl-avatar){display:none}
        .cl-app.is-collapsed .cl-brand{justify-content:center;padding:4px 0 12px}
        .cl-app.is-collapsed .cl-new,.cl-app.is-collapsed .cl-nav a,.cl-app.is-collapsed .cl-side-action{justify-content:center;padding:0}
        .cl-app.is-collapsed .cl-profile{justify-content:center}

        /* Main column */
        .cl-main{min-width:0;flex:1;display:flex;flex-direction:column;gap:12px;height:calc(100dvh - 24px);min-height:0;overflow:hidden}
        .cl-topbar{height:44px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 4px}
        .cl-top-left{display:flex;align-items:center;gap:12px}
        .cl-mobile-toggle{display:none}
        .cl-breadcrumb{font-size:13px;font-weight:600;color:rgba(255,255,255,.8)}
        .cl-top-right{display:flex;align-items:center;gap:14px}
        .cl-status{display:flex;align-items:center;gap:8px;color:rgba(255,255,255,.4);font-size:11px}
        .cl-status i{width:8px;height:8px;border-radius:50%;background:#4ADE80;box-shadow:0 0 8px rgba(74,222,128,.55)}
        .cl-connect{display:inline-flex;align-items:center;padding:9px 18px;border-radius:999px;background:#F0F0F0;color:#171717;font-size:13px;font-weight:600;text-decoration:none}
        .cl-connect:hover{background:#fff}
        .cl-top-avatar{width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:linear-gradient(135deg,#B41F1F,#6d1313);color:#fff;font-size:11px;font-weight:600}

        /* Chat view */
        .cl-workspace{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:0 24px;background:var(--panel);border:1px solid var(--line);border-radius:16px}
        .cl-chat-head{width:min(100%,900px);height:59px;flex:none;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line)}
        .cl-model-button{display:flex;align-items:center;gap:8px;padding:8px 10px;border:0;border-radius:8px;background:transparent;color:rgba(255,255,255,.8);font-size:13px;font-weight:600}
        .cl-model-button:hover{background:rgba(255,255,255,.05)}
        .cl-model-dot{width:8px;height:8px;border-radius:50%;background:var(--red2);box-shadow:0 0 0 3px rgba(228,91,85,.18)}
        .cl-chat-actions{display:flex;gap:7px}
        .cl-quiet-button{height:32px;padding:0 12px;border:1px solid rgba(255,255,255,.08);border-radius:8px;background:transparent;color:rgba(255,255,255,.6);font-size:12px}
        .cl-quiet-button:hover{border-color:rgba(228,91,85,.5);color:#fff}
        .cl-conversation{width:min(100%,820px);flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;display:flex;flex-direction:column;padding:36px 4px 22px}
        .cl-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px 10px 50px}
        .cl-orb{width:49px;height:49px;display:grid;place-items:center;border-radius:16px;background:linear-gradient(145deg,#B41F1F,#6d1313);color:#fff;font:500 25px "Lora",serif;box-shadow:0 8px 25px rgba(180,31,31,.3)}
        .cl-empty-logo{display:block;width:96px;height:96px;object-fit:contain;background:transparent;flex:none}
        .cl-empty-title{margin:18px 0 0;font:500 22px/1.3 "Lora",Georgia,serif;letter-spacing:.01em;color:rgba(255,255,255,.82)}
        .cl-empty p{max-width:440px;margin:0;color:rgba(255,255,255,.45);font-size:13.5px;line-height:1.7}
        .cl-suggestions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;width:min(100%,560px);margin-top:25px}
        .cl-suggestions button{min-height:54px;padding:10px 14px;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:rgba(255,255,255,.03);color:rgba(255,255,255,.7);text-align:left;font-size:13px;line-height:1.45;transition:border-color .15s,background .15s}
        .cl-suggestions button:hover{border-color:rgba(228,91,85,.5);background:rgba(255,255,255,.05);color:#fff}
        .cl-suggestions button span{float:right;color:var(--red2)}
        .cl-message{max-width:86%;margin:0 0 20px;padding:13px 16px;border-radius:15px;font-size:14px;line-height:1.7;white-space:pre-wrap}
        .cl-message.user{align-self:flex-end;background:rgba(255,255,255,.08);color:#fff;border-bottom-right-radius:5px}
        .cl-message.assistant{align-self:flex-start;padding-left:0;color:rgba(255,255,255,.85)}
        .cl-notice{width:min(100%,820px);margin:0 0 12px;padding:10px 14px;border-radius:10px;background:rgba(180,31,31,.1);border:1px solid rgba(228,91,85,.25);color:var(--blush);font-size:12px;line-height:1.5}
        .cl-composer-wrap{width:min(100%,820px);flex:none;padding:12px 0 22px}
        .cl-composer{padding:13px 14px 10px;border:1px solid rgba(255,255,255,.08);border-radius:16px;background:var(--bg)}
        .cl-composer:focus-within{border-color:rgba(228,91,85,.5);box-shadow:0 0 0 3px rgba(180,31,31,.14)}
        .cl-composer textarea{display:block;width:100%;min-height:57px;max-height:190px;resize:none;overflow-y:auto;border:0;outline:0;background:transparent;color:var(--text);font:14px/1.6 "DM Sans",system-ui,sans-serif}
        .cl-composer textarea::placeholder{color:rgba(255,255,255,.3)}
        .cl-composer-tools{display:flex;align-items:center;justify-content:space-between;gap:10px}
        .cl-tools-left,.cl-tools-right{display:flex;align-items:center;gap:7px}
        .cl-tool{height:30px;padding:0 9px;border:0;border-radius:8px;background:transparent;color:rgba(255,255,255,.45);font-size:12px}
        .cl-tool:hover{background:rgba(255,255,255,.06);color:rgba(255,255,255,.85)}
        .cl-send{width:32px;height:32px;border:0;border-radius:10px;background:var(--red);color:#fff;font-size:18px;line-height:1}
        .cl-send:hover{background:#8e1818}
        .cl-send:disabled{opacity:.4;cursor:not-allowed}
        .cl-disclaimer{margin:10px 0 0;text-align:center;color:rgba(255,255,255,.3);font-size:11px}

        /* Section pages (Automation / Models / Agents) */
        .cl-page{width:min(100%,1120px);margin:0 auto;padding:28px 6px 50px}
        .cl-page-eyebrow{color:var(--red2);font-size:11px;font-weight:600;letter-spacing:.22em}
        .cl-page h1{margin:12px 0 8px;font:600 36px/1.12 "Lora",Georgia,serif;letter-spacing:-.01em;color:#fff}
        .cl-page-intro{max-width:600px;margin:0;color:rgba(255,255,255,.45);font-size:14px;line-height:1.75}
        .cl-card-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:30px}
        .cl-card{position:relative;min-height:158px;padding:18px;border:1px solid var(--line);border-radius:16px;background:var(--panel);color:var(--text);transition:border-color .15s,transform .15s}
        .cl-card:hover{border-color:rgba(228,91,85,.4);transform:translateY(-2px)}
        .cl-card-tag{color:rgba(255,255,255,.35);font-size:10px;font-weight:600;letter-spacing:.14em}
        .cl-card h2{margin:20px 0 7px;font:600 18px "Lora",Georgia,serif;color:#fff}
        .cl-card p{margin:0;color:rgba(255,255,255,.5);font-size:13px;line-height:1.65}
        .cl-page-action{margin-top:14px;padding:14px 16px;border:1px solid var(--line);border-radius:16px;background:var(--panel);color:rgba(255,255,255,.45);font-size:12.5px;line-height:1.6}

        @media(max-width:900px){.cl-sidebar{width:210px;flex-basis:210px}.cl-card-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:680px){
          .cl-app{padding:8px;gap:0}
          .cl-sidebar{position:fixed;top:0;bottom:0;left:0;height:auto;width:275px;flex-basis:275px;border-radius:0 16px 16px 0;transform:translateX(-105%);box-shadow:15px 0 40px rgba(0,0,0,.5);transition:transform .2s;z-index:50}
          .cl-app.mobile-open .cl-sidebar{transform:translateX(0)}
          .cl-app.is-collapsed .cl-sidebar{width:275px;flex-basis:275px}
          .cl-app.is-collapsed .cl-brand strong,.cl-app.is-collapsed .cl-new span:not(.cl-plus),.cl-app.is-collapsed .cl-nav a span:not(.cl-icon),.cl-app.is-collapsed .cl-side-action span:not(.cl-icon),.cl-app.is-collapsed .cl-side-label,.cl-app.is-collapsed .cl-recent,.cl-app.is-collapsed .cl-profile>div:not(.cl-avatar){display:initial}
          .cl-app.is-collapsed .cl-recent{display:flex}
          .cl-app.is-collapsed .cl-brand{justify-content:flex-start;padding:4px 8px 12px}
          .cl-app.is-collapsed .cl-new,.cl-app.is-collapsed .cl-nav a,.cl-app.is-collapsed .cl-side-action{justify-content:flex-start;padding:0 12px}
          .cl-app.is-collapsed .cl-profile{justify-content:flex-start}
          .cl-app.is-collapsed .cl-collapse{display:block}
          .cl-main{height:calc(100dvh - 16px);min-height:0}
          .cl-mobile-toggle{display:grid;width:32px;height:32px;place-items:center;border:0;border-radius:8px;background:transparent;color:rgba(255,255,255,.7);font-size:19px}
          .cl-status{display:none}
          .cl-connect{padding:8px 14px}
          .cl-workspace{padding:0 14px}
          .cl-chat-head{height:53px}
          .cl-conversation{padding-top:20px}
          .cl-empty h1{font-size:26px}
          .cl-suggestions{grid-template-columns:1fr;max-width:420px}
          .cl-composer-wrap{padding-bottom:14px}
          .cl-page{padding:22px 4px 40px}
          .cl-page h1{font-size:30px}
          .cl-card-grid{grid-template-columns:1fr;gap:9px;margin-top:24px}
          .cl-card{min-height:0;padding:16px}
          .cl-card h2{margin-top:13px}
          .cl-scrim{position:fixed;inset:0;border:0;background:rgba(0,0,0,.6);z-index:45}
        }
      `}</style>

      <aside className="cl-sidebar">
        <div className="cl-brand">
          <img src="/clyrion-mark-red.svg" alt="" />
          <strong>Clyrion</strong>
          <button type="button" className="cl-collapse" onClick={() => setCollapsed((v) => !v)} aria-label="Toggle sidebar">☰</button>
        </div>
        <button type="button" className="cl-new" onClick={startNewChat}><span className="cl-plus">＋</span><span>New chat</span></button>
        <div className="cl-side-label">YOUR WORKSPACE</div>
        <nav className="cl-nav" aria-label="Workspace navigation">
          {navigation.map((item) => (
            <Link key={item.id} href={item.href} className={section === item.id ? "active" : ""} aria-current={section === item.id ? "page" : undefined} onClick={() => setMobileOpen(false)}>
              <NavIcon name={item.icon} /><span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="cl-side-label">RECENT</div>
        <div className="cl-recent">
          <button type="button" onClick={startNewChat}>Getting started with Clyrion</button>
          <button type="button" onClick={startNewChat}>New project ideas</button>
          <button type="button" onClick={startNewChat}>Research and analysis</button>
        </div>
        <div className="cl-side-bottom">
          <div className="cl-side-footer">
            <button type="button" className="cl-side-action"><NavIcon name="settings" /><span>Settings</span></button>
            <button type="button" className="cl-side-action"><NavIcon name="help" /><span>Help center</span></button>
          </div>
          <div className="cl-profile"><div className="cl-avatar">AA</div><div><b>My account</b><small>Personal workspace</small></div></div>
        </div>
      </aside>
      {mobileOpen && <button type="button" className="cl-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

      <main className="cl-main">
        <header className="cl-topbar">
          <div className="cl-top-left">
            <button type="button" className="cl-mobile-toggle" onClick={() => setMobileOpen((v) => !v)} aria-label="Toggle sidebar">☰</button>
            <span className="cl-breadcrumb">{navigation.find((item) => item.id === section)?.label}</span>
          </div>
          <div className="cl-top-right">
            <span className="cl-status"><i />Workspace ready</span>
            <Link href="/automation" className="cl-connect">Connect</Link>
            <span className="cl-top-avatar">AA</span>
          </div>
        </header>

        {isChatView ? (
          <section className="cl-workspace">
            <div className="cl-chat-head">
              <span className="cl-model-button"><i className="cl-model-dot" />{model}</span>
              <div className="cl-chat-actions"><button className="cl-quiet-button" onClick={startNewChat}>New conversation</button></div>
            </div>
            <div className="cl-conversation">
              {messages.length === 0 ? (
                <div className="cl-empty">
                  <img className="cl-empty-logo" src="/clyrion-mark-red.svg" alt="Clyrion" />
                  <h1 className="cl-empty-title">{greeting}</h1>
                </div>
              ) : messages.map((message, index) => <div key={index} className={`cl-message ${message.role}`}>{message.text}</div>)}
            </div>
            {notice && <div className="cl-notice" role="status">{notice}</div>}
            <div className="cl-composer-wrap">
              <div className="cl-composer">
                <textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Message Clyrion..." aria-label="Message Clyrion" disabled={isSending} />
                <div className="cl-composer-tools">
                  <div className="cl-tools-left"><button className="cl-tool" onClick={() => setNotice("File uploads will be available when workspace storage is connected.")}>＋ Attach</button><button className="cl-tool" onClick={() => setNotice("Web search will be available when a search provider is connected.")}>◎ Search</button><button className="cl-tool" onClick={() => setNotice("Additional tools will appear here as integrations are connected.")}>··· Tools</button></div>
                  <div className="cl-tools-right"><span className="cl-tool">{model}</span><button className="cl-send" onClick={sendMessage} disabled={!draft.trim() || isSending} aria-label="Send message">{isSending ? "…" : "↑"}</button></div>
                </div>
              </div>
              <p className="cl-disclaimer">Clyrion can make mistakes. Verify important information.</p>
            </div>
          </section>
        ) : page && (
          <section className="cl-page">
            <span className="cl-page-eyebrow">{page.eyebrow}</span>
            <h1>{page.title}</h1>
            <p className="cl-page-intro">{page.description}</p>
            <div className="cl-card-grid">
              {page.cards.map(([title, description, tag]) => (
                <article className="cl-card" key={title}><span className="cl-card-tag">{tag}</span><h2>{title}</h2><p>{description}</p></article>
              ))}
            </div>
            <div className="cl-page-action">Your connected services and account configuration will appear here as integrations and provider connections are enabled.</div>
          </section>
        )}
      </main>
    </div>
  );
}