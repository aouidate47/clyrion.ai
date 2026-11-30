"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "../../lib/auth";
import { Bot, Code2, MessageCircle, PenTool } from "lucide-react";
import { useEffect, useRef, useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import { USER_PROFILES, type UserProfile } from "../../lib/profiles";
import ParticleMark from "./particle-mark/ParticleMark";

type Section = "workspace" | "chat" | "automation" | "models" | "agents" | "code" | "design" | "team";
type Message = { id?: string; role: "user" | "assistant"; text: string; createdAt?: number };

type SpeechRecognitionResultLike = { isFinal: boolean; [index: number]: { transcript: string } };
type SpeechRecognitionEventLike = { resultIndex: number; results: ArrayLike<SpeechRecognitionResultLike> };
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

function getGreeting(profile: UserProfile) {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return `good morning, ${profile.toLowerCase()}`;
  if (hour >= 12 && hour < 18) return `good afternoon, ${profile.toLowerCase()}`;
  if (hour >= 18 && hour < 22) return `good evening, ${profile.toLowerCase()}`;
  return `good night, ${profile.toLowerCase()}`;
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

/* Icons for the primary products, matching the mobile bottom tab bar. */
const TAB_ICONS: Record<string, ComponentType<{ size?: number; strokeWidth?: number }>> = {
  chat: MessageCircle,
  code: Code2,
  design: PenTool,
  agents: Bot,
};

function NavIcon({ name }: { name: string }) {
  const TabIcon = TAB_ICONS[name];
  if (TabIcon) {
    return (
      <span className="cl-icon" aria-hidden="true">
        <TabIcon strokeWidth={1.8} />
      </span>
    );
  }

  if (name === "team") return <span className="cl-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="24" cy="17" r="6" fill="currentColor" fillOpacity=".25"/><path d="M13 39c0-6.5 4.5-11 11-11s11 4.5 11 11z" fill="currentColor" fillOpacity=".25"/><circle cx="9.5" cy="22" r="3.6"/><circle cx="38.5" cy="22" r="3.6"/><path d="M4 37c0-4.5 2.5-7.5 5.5-7.5M44 37c0-4.5-2.5-7.5-5.5-7.5"/></svg></span>;

  const ProductIcon = PRODUCT_ICONS[name];
  if (ProductIcon) {
    return (
      <span className="cl-icon" aria-hidden="true">
        <ProductIcon strokeWidth={1.7} />
      </span>
    );
  }

  const paths: Record<string, ReactNode> = {
    home: <><path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 3v-3.5A1.5 1.5 0 0 1 2.5 16V7A1.5 1.5 0 0 1 4 5.5Z" /><path d="M7 10h10M7 13.5h7" /></>,
    chat: <><path d="M4 5.5h16a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H9l-5 3v-3.5A1.5 1.5 0 0 1 2.5 16V7A1.5 1.5 0 0 1 4 5.5Z" /><path d="M7 10h10M7 13.5h7" /></>,
    settings: <><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9.4a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1.9-1.1 1.8M12 17h.01" /></>,
    design: <><path d="M12 2 6 12l2 6h8l2-6L12 2Z" /><path d="M12 2v10" /><circle cx="12" cy="13" r="1.3" /></>,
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
  { id: "workspace",  label: "Cly Chat",         icon: "chat",       href: "/workspace" },
  { id: "code",       label: "Cly Code",         icon: "code",       href: "/code" },
  { id: "design",     label: "Cly Design",       icon: "design",     href: "/design" },
  { id: "agents",     label: "Cly Agents",       icon: "agents",     href: "/agents" },
  { id: "team",       label: "Cly Team",         icon: "team",       href: "/team" },
  { id: "automation", label: "Connected apps",   icon: "automation", href: "/automation" },
  { id: "models",     label: "Connected Models", icon: "models",     href: "/models" },
];


type DemoConversation = {
  sessionId: string;
  messages: Array<Pick<Message, "role" | "text">>;
};

const DEMO_CONVERSATIONS: Record<"gettingStarted" | "projectIdeas" | "research", DemoConversation> = {
  gettingStarted: {
    sessionId: "demo-getting-started",
    messages: [
      { role: "user", text: "I’m new to Clyrion. What exactly can I do here?" },
      { role: "assistant", text: "Welcome to Clyrion. It brings your AI conversations, models, connected tools and workflows into one workspace. You can use Clyrion chat for everyday questions, choose different models for different tasks, connect services such as Gmail or Google Drive when available, and build agents or automations around repeatable work.\n\nA useful way to start is to pick one task you do often and build your workflow around it." },
      { role: "user", text: "Can I use different AI models in the same workspace?" },
      { role: "assistant", text: "Yes. The Models area is designed to let you manage model providers and choose the model that fits the job. For example, you might use one model for quick drafting, another for careful analysis, and another for coding. Your workspace is the place you organize that work; the model is the engine you select for a particular task." },
      { role: "user", text: "What about connecting my apps? I use Gmail, Calendar and GitHub." },
      { role: "assistant", text: "Those are good starting points. Connected apps are intended to let Clyrion work with information and actions across your tools—for example, summarize an email thread, prepare for a calendar meeting, or help review a GitHub issue. You’ll need to authorize each connection before Clyrion can access it. Only connect the accounts and permissions you’re comfortable granting." },
      { role: "user", text: "What would you recommend I do first?" },
      { role: "assistant", text: "Start with a small, useful workflow: ask Clyrion to turn a rough project brief into a task list, then refine the result in chat. After that, explore Models and connect one app you use every day. Once you understand the basics, you can turn a repeated task into an agent or automation. You do not need to configure everything at once." }
    ]
  },
  projectIdeas: {
    sessionId: "demo-new-project-ideas",
    messages: [
      { role: "user", text: "I want to start a new business, but I don’t want to build something just because it sounds exciting. Help me find a real opportunity." },
      { role: "assistant", text: "Then let’s start with problems, not product ideas. A promising business usually has a clearly defined customer, a recurring problem, an existing willingness to pay, and a practical way to reach buyers. We should compare ideas against those criteria before choosing one." },
      { role: "user", text: "I’m interested in services for small hotels, riads and restaurants. Many of them still manage things manually." },
      { role: "assistant", text: "That gives us a useful customer segment. Three directions worth investigating are:\n\n1. **Guest communication service:** organize enquiries, FAQs and follow-ups across channels.\n2. **Operations dashboard:** bring reservations, tasks and staff handovers into one simple view.\n3. **Digital growth service:** help properties improve their website, direct bookings and local visibility.\n\nThe first two could become software products, while the third can generate service revenue sooner." },
      { role: "user", text: "Which one would be easiest to validate without spending much money?" },
      { role: "assistant", text: "The digital growth service is likely the cheapest to test because you can deliver it manually with existing tools. Interview five property owners, identify one measurable issue—such as missed enquiries or weak direct-booking conversion—and offer a small paid pilot. For the software ideas, create a clickable prototype or a manual concierge version before building the full product." },
      { role: "user", text: "How do I know if the problem is strong enough?" },
      { role: "assistant", text: "Look for evidence of urgency. Ask owners how often the problem happens, what it costs them, how they handle it today, and whether they have already paid for a solution. A compliment is weak evidence; a scheduled pilot, a deposit or a clear commitment to pay is much stronger.\n\nMy recommendation: run ten short discovery interviews, then try to secure two paid pilots for one narrowly defined service. Use what customers actually buy to decide whether a software product is justified." }
    ]
  },
  research: {
    sessionId: "demo-research-and-analysis",
    messages: [
      { role: "user", text: "Help me structure a market research project before I invest time in a new product." },
      { role: "assistant", text: "A useful research project should answer a decision, not just collect information. I suggest five workstreams: market definition, customer needs, competitor landscape, pricing and business model, and risks. We should finish with a recommendation and a list of assumptions that still need validation." },
      { role: "user", text: "Let’s say the product is a digital operations platform for independent hotels and riads in Morocco. What should we investigate?" },
      { role: "assistant", text: "First, define the segment precisely: independent properties, approximate room count, location, seasonality and current software usage. Then investigate:\n\n- **Customer workflow:** reservations, guest messaging, housekeeping, payments and reporting.\n- **Pain points:** duplicated data, slow replies, manual handovers and disconnected tools.\n- **Alternatives:** spreadsheets, messaging apps, property-management systems and channel managers.\n- **Buying criteria:** ease of use, language support, onboarding, reliability and monthly price.\n- **Adoption barriers:** staff training, connectivity, data migration and trust.\n\nAvoid treating all accommodation businesses as one customer group; a small riad may have very different needs from a 100-room hotel." },
      { role: "user", text: "How should I compare competitors fairly?" },
      { role: "assistant", text: "Use the same criteria for every competitor: target customer, core workflows, integrations, onboarding effort, language support, pricing structure, support model and notable limitations. Separate verified facts from your interpretation. If pricing is not public, mark it as unavailable rather than estimating it. Also include indirect competitors, because a spreadsheet plus WhatsApp may be the real alternative customers use today." },
      { role: "user", text: "What would a good final research report look like?" },
      { role: "assistant", text: "Keep the report decision-oriented:\n\n1. **Executive summary:** the opportunity and the decision requested.\n2. **Market scope:** customer segment, geography and assumptions.\n3. **Customer evidence:** interview findings, recurring problems and willingness to pay.\n4. **Competitive analysis:** direct and indirect alternatives compared consistently.\n5. **Business model:** pricing hypotheses, acquisition channels and delivery costs.\n6. **Risks:** adoption, competition, operations, regulation and technical dependencies.\n7. **Recommendation:** proceed, run a limited pilot, change the segment or stop.\n\nEnd with the next three experiments, each with an owner, deadline and measurable success criterion. That turns research into an actionable decision." }
    ]
  }
};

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
  team: {
    eyebrow: "COLLABORATION",
    title: "Team",
    description: "Bring your people together in one shared Clyrion workspace.",
    cards: [
      ["Team members", "Invite and manage the people you work with.", "MEMBERS"],
      ["Shared workspace", "Keep projects and conversations organized across your team.", "WORKSPACE"],
      ["Roles and access", "Control who can view and manage shared resources.", "PERMISSIONS"],
    ],
  },
  design: {
    eyebrow: "CLY DESIGN",
    title: "CLY Design",
    description: "Create and refine editable designs with AI. CLY Design is planned to render real HTML and CSS artboards rather than flat images.",
    cards: [
      ["Social content", "Create posts, covers and campaign visuals.", "DESIGN"],
      ["Web and app UI", "Explore landing pages, website layouts and app screens.", "UI"],
      ["Posters and flyers", "Design invitations, posters and print-ready concepts.", "CREATIVE"],
      ["Editable artboards", "Work with structured, editable design files.", "CANVAS"],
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


const CODE_TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|<!DOCTYPE[^>]*>|<!--[ \s\S]*?-->|<\/?[A-Za-z][\w:-]*|\/?>|[A-Za-z_:][\w:.-]*(?=\s*=)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60(?:\\.|[^\x60\\])*\x60|\b(?:const|let|var|function|return|if|else|for|while|async|await|import|from|export|default|class|extends|new|this|throw|try|catch|finally|interface|type|enum|public|private|static|readonly|true|false|null|undefined|def|print|pass|in|is|not|and|or|None|True|False)\b|\b\d+(?:\.\d+)?\b|[{}()[\];,.<>:=+\/!?-])/g;

function highlightCode(source: string) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of source.matchAll(CODE_TOKEN)) {
    const token = match[0];
    const index = match.index ?? 0;
    if (index > last) parts.push(source.slice(last, index));
    let kind = "plain";
    if (/^(\/\/|\/\*|#|<!--)/.test(token)) kind = "comment";
    else if (/^(["'\x60])/.test(token)) kind = "string";
    else if (/^\d/.test(token)) kind = "number";
    else if (/^(<\/?|\/?>|<!DOCTYPE)/i.test(token)) kind = "tag";
    else if (/^(const|let|var|function|return|if|else|for|while|async|await|import|from|export|default|class|extends|new|this|throw|try|catch|finally|interface|type|enum|public|private|static|readonly|def|print|pass|in|is|not|and|or)\b/.test(token)) kind = "keyword";
    else if (/^[{}()[\];,.<>:=+\/!?-]$/.test(token)) kind = "punctuation";
    else if (/^[A-Za-z_:]/.test(token)) kind = "attribute";
    parts.push(<span className={kind} key={index + "-" + token}>{token}</span>);
    last = index + token.length;
  }
  if (last < source.length) parts.push(source.slice(last));
  return parts;
}

function renderAssistantInline(source: string): ReactNode[] {
  const parts = source.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.filter(Boolean).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <span key={index}>{part.slice(1, -1)}</span>;
    }
    return <span key={index}>{part.replace(/(^|\s)#+(?=\s|$)/g, "$1").replace(/(^|\s)\*{1,2}(?=\s|$)/g, "$1")}</span>;
  });
}

function AssistantText({ text }: { text: string }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return <div className="cl-message-text">{blocks.map((block, index) => {
    const lines = block.split("\n");
    const isHeading = lines.length === 1 && /^\s*#{1,6}\s+/.test(lines[0]);
    const cleaned = lines.map((line) => line.replace(/^\s*#{1,6}\s+/, "").replace(/^\s*[-+]\s+/, ""));
    if (isHeading) return <p key={index}><strong>{renderAssistantInline(cleaned[0])}</strong></p>;
    return <p key={index}>{cleaned.map((line, lineIndex) => <span key={lineIndex}>{lineIndex > 0 ? <br /> : null}{renderAssistantInline(line)}</span>)}</p>;
  })}</div>;
}

function AssistantActions({ text }: { text: string }) {
  const [feedback, setFeedback] = useState<"like" | "dislike" | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const toggleSpeech = () => {
    if (!("speechSynthesis" in window)) return;
    if (window.speechSynthesis.speaking) {
      if (window.speechSynthesis.paused) { window.speechSynthesis.resume(); setPaused(false); }
      else { window.speechSynthesis.pause(); setPaused(true); }
      return;
    }
    const speech = window.speechSynthesis;
    const voices = speech.getVoices();
    // Clyrion's read-aloud voice is English-only: prefer modern, natural-sounding
    // system voices when available, with a standard US English fallback.
    const englishVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith("en"));
    const modernVoice = englishVoices.find((voice) =>
      /natural|neural|online|aria|jenny|ava|samantha|google.*english|premium/i.test(voice.name)
    );
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = modernVoice || englishVoices.find((voice) => voice.default) || englishVoices[0] || null;
    utterance.lang = utterance.voice?.lang || "en-US";
    utterance.rate = 1.06;
    utterance.pitch = 1.02;
    utterance.volume = 1;
    utterance.onend = () => { setSpeaking(false); setPaused(false); };
    utterance.onerror = () => { setSpeaking(false); setPaused(false); };
    setSpeaking(true);
    speech.speak(utterance);
  };
  const getBrandedShareText = (content: string) =>
    `Shared from Clyrion AI Workspace
Explore Clyrion: https://clyrion.ai

${content}

—
Clyrion AI | Think clearly. Build what matters.`;

  const copyMessage = async () => {
    const brandedText = getBrandedShareText(text);
    try { await navigator.clipboard.writeText(brandedText); }
    catch {
      const field = document.createElement("textarea");
      field.value = brandedText; field.style.position = "fixed"; field.style.opacity = "0";
      document.body.appendChild(field); field.select(); document.execCommand("copy"); field.remove();
    }
  };
  const shareMessage = async () => {
    const brandedText = getBrandedShareText(text);
    try {
      if (navigator.share) await navigator.share({ title: "Shared from Clyrion AI Workspace", text: brandedText, url: "https://clyrion.ai" });
      else await navigator.clipboard.writeText(brandedText);
    } catch (error) { if (error instanceof Error && error.name === "AbortError") return; }
  };
  return <div className="cl-message-actions" aria-label="Assistant message actions">
    <button type="button" aria-label="Copy response" title="Copy" onClick={copyMessage}><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg></button>
    <button type="button" aria-label="Share response" title="Share" onClick={shareMessage}><svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5m-7.6 7.4 7.6 4.5"/></svg></button>
    <button type="button" aria-label={paused ? "Resume voice playback" : speaking ? "Pause voice playback" : "Read response aloud"} title={paused ? "Resume" : speaking ? "Pause" : "Read aloud"} onClick={toggleSpeech}><svg viewBox="0 0 24 24">{speaking ? paused ? <path d="m9 5 10 7-10 7V5Z"/> : <path d="M8 5v14M16 5v14"/> : <><path d="M4 10v4h4l5 4V6l-5 4H4Z"/><path d="M17 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/></>}</svg></button>
    <button type="button" aria-label="Like response" title="Good response" aria-pressed={feedback === "like"} className={feedback === "like" ? "is-selected" : ""} onClick={() => setFeedback(feedback === "like" ? null : "like")}><svg viewBox="0 0 24 24"><path d="M7 10v11H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3Zm0 0 5-8 1.5 1.5a3 3 0 0 1 .7 3L13 10h5.5a3 3 0 0 1 2.9 3.8l-1.8 6A3 3 0 0 1 16.7 22H7"/></svg></button>
    <button type="button" aria-label="Dislike response" title="Bad response" aria-pressed={feedback === "dislike"} className={feedback === "dislike" ? "is-selected" : ""} onClick={() => setFeedback(feedback === "dislike" ? null : "dislike")}><svg viewBox="0 0 24 24"><path d="M7 14V3H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3Zm0 0 5 8 1.5-1.5a3 3 0 0 0 .7-3L13 14h5.5a3 3 0 0 0 2.9-3.8l-1.8-6A3 3 0 0 0 16.7 2H7"/></svg></button>
  </div>;
}

function AssistantMessage({ text }: { text: string }) {
  const segments = text.split(/(\x60\x60\x60[\w+#.-]*\n?[\s\S]*?\x60\x60\x60)/g);
  return <div className="cl-assistant-content">{segments.map((segment, index) => {
    const match = segment.match(/^\x60\x60\x60([\w+#.-]*)\n?([\s\S]*?)\x60\x60\x60$/);
    if (match) return <div className="cl-code-block" key={index}><div className="cl-code-language">{match[1] || "code"}</div><pre><code>{highlightCode(match[2].replace(/\n$/, ""))}</code></pre></div>;
    return segment ? <AssistantText key={index} text={segment} /> : null;
  })}</div>;
}

export default function ClyrionApp({ section }: { section: Section }) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [accountPage, setAccountPage] = useState<"settings" | "help" | "admin" | "billing" | "terms & privacy" | null>(null);
  const [conversationMenuOpen, setConversationMenuOpen] = useState(false);
  const [recentConversationsOpen, setRecentConversationsOpen] = useState(false);
  const [workspaceNavOpen, setWorkspaceNavOpen] = useState(true);
  const conversationMenuRef = useRef<HTMLDivElement>(null);
  const [conversationSearchOpen, setConversationSearchOpen] = useState(false);
  const [conversationSearch, setConversationSearch] = useState("");
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [draft, setDraft] = useState("");
  const [callDraft, setCallDraft] = useState("");
  const [callSettingsOpen, setCallSettingsOpen] = useState(false);
  const callTextareaRef = useRef<HTMLTextAreaElement>(null);
  const [attachmentMenuOpen, setAttachmentMenuOpen] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const conversationRef = useRef<HTMLElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [openUserMessageMenu, setOpenUserMessageMenu] = useState<number | null>(null);
  const [pressedUserMessageIndex, setPressedUserMessageIndex] = useState<number | null>(null);
  const [editingMessageIndex, setEditingMessageIndex] = useState<number | null>(null);
  const [editingDraft, setEditingDraft] = useState("");
  const messagePressTimerRef = useRef<number | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [model] = useState("Gemini 3.7 Flash");
  const [notice, setNotice] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isSlowThinking, setIsSlowThinking] = useState(false);
  const isSendingRef = useRef(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [greeting, setGreeting] = useState("good morning, founder");
  const [userProfile, setUserProfile] = useState<UserProfile>("Founder");
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [accountUser, setAccountUser] = useState<User | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isVoicePaused, setIsVoicePaused] = useState(false);
  const [isVoiceCall, setIsVoiceCall] = useState(false);
  const [callTranscript, setCallTranscript] = useState("");
  const [assistantCallTranscript, setAssistantCallTranscript] = useState("");
  const [callStatus, setCallStatus] = useState<"connecting" | "listening" | "speaking" | "muted" | "error">("connecting");
  const [isCallMuted, setIsCallMuted] = useState(false);
  const [isSpeakerEnabled, setIsSpeakerEnabled] = useState(true);
  const [callAudioLevel, setCallAudioLevel] = useState(0);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const callModeRef = useRef(false);
  const callBufferRef = useRef("");
  const callTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callSetupTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callWaitingRef = useRef(false);
  const callSocketRef = useRef<WebSocket | null>(null);
  const callStreamRef = useRef<MediaStream | null>(null);
  const callAudioContextRef = useRef<AudioContext | null>(null);
  const callProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const callPlaybackSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const callPlaybackTimeRef = useRef(0);
  const callMutedRef = useRef(false);
  const callSpeakerEnabledRef = useRef(true);
  const callSetupReadyRef = useRef(false);
  const [voiceLevels, setVoiceLevels] = useState<number[]>(() => Array(48).fill(2));
  const speechRecognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voicePauseRequestedRef = useRef(false);
  const voiceBaseDraftRef = useRef("");
  const voiceTranscriptRef = useRef("");
  const voiceCancelRequestedRef = useRef(false);

  const resizeComposer = (textarea: HTMLTextAreaElement) => {
    const maxHeight = 150;
    textarea.style.height = "1px";
    const contentHeight = textarea.scrollHeight;
    const nextHeight = Math.max(42, Math.min(contentHeight, maxHeight));
    textarea.style.height = `${nextHeight}px`;
    textarea.style.overflowY = contentHeight > maxHeight ? "auto" : "hidden";
  };

  useEffect(() => onAuthStateChanged(auth, setAccountUser), []);

  useEffect(() => {
    if (textareaRef.current) resizeComposer(textareaRef.current);
  }, [draft, isListening, isVoicePaused]);

  useEffect(() => {
    if (!isSending) {
      setIsSlowThinking(false);
      return;
    }
    setIsSlowThinking(false);
    const timer = window.setTimeout(() => setIsSlowThinking(true), 3000);
    return () => window.clearTimeout(timer);
  }, [isSending]);

  useEffect(() => {
    if (!isListening || !navigator.mediaDevices?.getUserMedia) {
      setVoiceLevels(Array(48).fill(2));
      return;
    }

    let cancelled = false;
    let frame = 0;
    let stream: MediaStream | null = null;
    let audioContext: AudioContext | null = null;

    const startMeter = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        audioContext = new AudioContext();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.78;
        source.connect(analyser);
        const samples = new Uint8Array(analyser.fftSize);

        let frameCount = 0;
        let displayedHeight = 2;
        const updateLevels = () => {
          if (cancelled) return;
          analyser.getByteTimeDomainData(samples);
          let energy = 0;
          let peak = 0;
          for (let i = 0; i < samples.length; i += 1) {
            const amplitude = Math.abs((samples[i] - 128) / 128);
            energy += amplitude * amplitude;            if (amplitude > peak) peak = amplitude;
          }
          const rms = Math.sqrt(energy / samples.length);
          // Speech can be quiet after iOS noise suppression. Combine RMS and
          // short peaks, then apply enough gain to make ordinary speech visible.
          const level = Math.max(0, rms - 0.003) * 15 + Math.max(0, peak - 0.012) * 0.22;
          const intensity = Math.min(1, level);
          const targetHeight = 2 + Math.pow(intensity, 0.72) * 30;
          displayedHeight += (targetHeight - displayedHeight) * (targetHeight > displayedHeight ? 0.58 : 0.24);

          // Keep the history moving left even in silence; append the live
          // volume envelope at a steady visual cadence rather than every frame.
          frameCount += 1;
          if (frameCount % 3 === 0) {
            setVoiceLevels((previous) => [...previous.slice(1), Math.max(2, displayedHeight)]);
          }
          frame = window.requestAnimationFrame(updateLevels);
        };
        if (audioContext.state === "suspended") await audioContext.resume();
        if (!cancelled) frame = window.requestAnimationFrame(updateLevels);
      } catch {
        if (!cancelled) setVoiceLevels(Array(48).fill(2));
      }
    };

    void startMeter();
    return () => {
      cancelled = true;
      if (frame) window.cancelAnimationFrame(frame);
      stream?.getTracks().forEach((track) => track.stop());
      if (audioContext && audioContext.state !== "closed") void audioContext.close();
    };
  }, [isListening]);

  useEffect(() => {
    if (!conversationMenuOpen) return;
    const handleOutsideInteraction = (event: PointerEvent) => {
      if (!conversationMenuRef.current?.contains(event.target as Node)) {
        setConversationMenuOpen(false);
      }
    };
    const handleMenuKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setConversationMenuOpen(false);
    };
    document.addEventListener("pointerdown", handleOutsideInteraction);
    document.addEventListener("keydown", handleMenuKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handleOutsideInteraction);
      document.removeEventListener("keydown", handleMenuKeyDown);
    };
  }, [conversationMenuOpen]);

  useEffect(() => {
    const viewport = window.visualViewport;
    let frame = 0;
    let lastHeight = -1;
    let lastTop = -1;

    // Keep the fixed app shell aligned with the *visible* iOS viewport.
    // iOS can pan the visual viewport when an input receives focus; tracking
    // offsetTop is necessary so the conversation and composer do not slide
    // behind the browser/app viewport. Writes are coalesced and only changed
    // values are applied to avoid layout churn during keyboard animation.
    const updateAppViewport = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const height = Math.round(viewport?.height ?? window.innerHeight);
        const top = Math.round(viewport?.offsetTop ?? 0);
        if (height !== lastHeight) {
          lastHeight = height;
          document.documentElement.style.setProperty("--cl-viewport-height", `${height}px`);
        }
        if (top !== lastTop) {
          lastTop = top;
          document.documentElement.style.setProperty("--cl-viewport-top", `${top}px`);
        }
      });
    };

    updateAppViewport();
    viewport?.addEventListener("resize", updateAppViewport, { passive: true });
    viewport?.addEventListener("scroll", updateAppViewport, { passive: true });
    window.addEventListener("resize", updateAppViewport, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      viewport?.removeEventListener("resize", updateAppViewport);
      viewport?.removeEventListener("scroll", updateAppViewport);
      window.removeEventListener("resize", updateAppViewport);
      document.documentElement.style.removeProperty("--cl-viewport-height");
      document.documentElement.style.removeProperty("--cl-viewport-top");
    };
  }, []);

  useEffect(() => {
    try {
      const savedProfile = window.localStorage.getItem("clyrion-user-profile");
      const profile = USER_PROFILES.find((item) => item.name === savedProfile);
      if (profile) {
        setUserProfile(profile.name);
        setHasProfile(true);
      } else {
        router.replace("/role");
      }
    } catch {
      // Storage may be blocked. Stay on the loading screen without redirecting repeatedly.
    } finally {
      setProfileLoaded(true);
    }
  }, [router]);

  useEffect(() => {
    const updateGreeting = () => setGreeting(getGreeting(userProfile));
    updateGreeting();
    const interval = window.setInterval(updateGreeting, 60_000);
    return () => window.clearInterval(interval);
  }, [userProfile]);

  useEffect(() => {
    try {
      const savedSessionId = window.localStorage.getItem("clyrion-session-id") || "";
      const savedMessages = window.localStorage.getItem("clyrion-messages");
      if (savedSessionId) setSessionId(savedSessionId);
      if (savedMessages) {
        const parsed: unknown = JSON.parse(savedMessages);
        if (
          Array.isArray(parsed) &&
          parsed.every((item) =>
            item &&
            (item.role === "user" || item.role === "assistant") &&
            typeof item.text === "string"
          )
        ) {
          setMessages(parsed as Message[]);
        }
      }
    } catch {
      window.localStorage.removeItem("clyrion-messages");
    } finally {
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem("clyrion-messages", JSON.stringify(messages));
  }, [messages, isHydrated]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (shortcutsOpen) { setShortcutsOpen(false); return; }
        if (attachmentMenuOpen) { setAttachmentMenuOpen(false); return; }
        if (accountMenuOpen) { setAccountMenuOpen(false); return; }
        if (conversationMenuOpen) { setConversationMenuOpen(false); return; }
        if (openUserMessageMenu !== null) { setOpenUserMessageMenu(null); return; }
        if (mobileOpen) { setMobileOpen(false); return; }
        if (isListening) { cancelVoiceDictation(); return; }
        return;
      }

      const modifier = event.ctrlKey || event.metaKey;
      if (!modifier || event.altKey) return;
      const key = event.key.toLowerCase();

      if (key === "n") {
        event.preventDefault();
        startNewChat();
        setConversationMenuOpen(false);
        setMobileOpen(false);
        return;
      }

      if (key === "u") {
        event.preventDefault();
        setAttachmentMenuOpen(false);
        fileInputRef.current?.click();
        return;
      }

      if (key === "b") {
        event.preventDefault();
        if (window.matchMedia("(max-width: 767px)").matches) setMobileOpen((open) => !open);
        else setCollapsed((value) => !value);
        return;
      }

      if (key === "f" && (section === "workspace" || section === "chat")) {
        event.preventDefault();
        setConversationMenuOpen(true);
        setConversationSearchOpen(true);
        return;
      }

      if (key === "/") {
        event.preventDefault();
        setShortcutsOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, [section, shortcutsOpen, attachmentMenuOpen, accountMenuOpen, conversationMenuOpen, openUserMessageMenu, mobileOpen, isListening]);

  useEffect(() => {
    const conversation = conversationRef.current;
    if (!conversation) return;
    conversation.scrollTo({ top: conversation.scrollHeight, behavior: "smooth" });
    setShowScrollToBottom(false);
  }, [messages]);

  const handleConversationScroll = () => {
    const conversation = conversationRef.current;
    if (!conversation) return;
    const distanceFromBottom =
      conversation.scrollHeight - conversation.scrollTop - conversation.clientHeight;
    const hasScrollableHistory = conversation.scrollHeight > conversation.clientHeight + 160;
    setShowScrollToBottom(hasScrollableHistory && distanceFromBottom > 140);
  };

  const playMessageHoldFeedback = () => {
    try {
      const audio = new window.AudioContext();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(760, audio.currentTime);
      gain.gain.setValueAtTime(0.0001, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.018, audio.currentTime + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.045);
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + 0.05);
      oscillator.onended = () => { void audio.close(); };
    } catch {
      // Audio feedback is optional; the visual and supported vibration cues remain.
    }
  };

  const startUserMessagePress = (index: number) => {
    if (messagePressTimerRef.current) window.clearTimeout(messagePressTimerRef.current);
    setPressedUserMessageIndex(index);
    messagePressTimerRef.current = window.setTimeout(() => {
      setOpenUserMessageMenu(index);
      setPressedUserMessageIndex(index);
      // Android browsers may expose native vibration. iOS Safari does not
      // expose the Taptic Engine to web pages, so use a short spring animation.
      if ("vibrate" in navigator) navigator.vibrate(12);
      playMessageHoldFeedback();
      messagePressTimerRef.current = null;
    }, 520);
  };
  const endUserMessagePress = () => {
    if (messagePressTimerRef.current) window.clearTimeout(messagePressTimerRef.current);
    messagePressTimerRef.current = null;
    setPressedUserMessageIndex((current) => current === openUserMessageMenu ? current : null);
  };
  const copyUserPrompt = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setNotice("Prompt copied."); }
    catch { setNotice("Could not copy this prompt."); }
    setOpenUserMessageMenu(null);
  };
  const editUserPrompt = (index: number) => {
    const message = messages[index];
    if (!message || message.role !== "user") return;
    setEditingDraft(message.text);
    setEditingMessageIndex(index);
    setOpenUserMessageMenu(null);
    setPressedUserMessageIndex(null);
  };

  const cancelEditUserPrompt = () => {
    setEditingMessageIndex(null);
    setEditingDraft("");
    setOpenUserMessageMenu(null);
    setPressedUserMessageIndex(null);
  };

  const saveEditedUserPrompt = async () => {
    const index = editingMessageIndex;
    const value = editingDraft.trim();
    const original = index === null ? null : messages[index];
    if (index === null || !original || original.role !== "user" || !value || isSendingRef.current) return;

    isSendingRef.current = true;
    setIsSending(true);
    setEditingMessageIndex(null);
    setEditingDraft("");
    setNotice("");
    setMessages((current) => current.slice(0, index).concat({
      ...current[index],
      id: current[index]?.id || crypto.randomUUID(),
      text: value,
    }));

    try {
      const activeSessionId = sessionId || window.localStorage.getItem("clyrion-session-id") || crypto.randomUUID();
      setSessionId(activeSessionId);
      window.localStorage.setItem("clyrion-session-id", activeSessionId);
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: value,
          sessionId: activeSessionId,
          isEdit: true,
          editedMessageId: original.id || `message-${index}`,
        }),
      });
      const data = await response.json();
      if (!response.ok || typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error(data.error || "Clyrion could not regenerate a response. Please try again.");
      }
      if (typeof data.sessionId === "string" && data.sessionId) {
        setSessionId(data.sessionId);
        window.localStorage.setItem("clyrion-session-id", data.sessionId);
      }
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", text: data.reply }]);
      if (callModeRef.current && typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(data.reply);
        utterance.rate = 1;
        setIsAssistantSpeaking(true);
        utterance.onend = () => {
          setIsAssistantSpeaking(false);
          if (callModeRef.current && !isCallMuted && !isVoicePaused) {
            callWaitingRef.current = false;
            startVoiceRecognition("");
          }
        };
        window.speechSynthesis.speak(utterance);
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not submit the edited prompt. Please try again.");
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
    }
  };
  const shareUserPrompt = async (text: string) => {
    const brandedText = `Shared from Clyrion AI Workspace
Explore Clyrion: https://clyrion.ai

${text}

—
Clyrion AI | Think clearly. Build what matters.`;
    try {
      if (navigator.share) await navigator.share({ title: "Prompt from Clyrion AI Workspace", text: brandedText, url: "https://clyrion.ai" });
      else { await navigator.clipboard.writeText(brandedText); setNotice("Branded prompt copied to clipboard."); }
    } catch (error) { if (error instanceof Error && error.name !== "AbortError") setNotice("Could not share this prompt."); }
    setOpenUserMessageMenu(null);
  };
  const deleteUserPrompt = (index: number) => {
    setMessages((current) => current.filter((_, messageIndex) => messageIndex !== index));
    setOpenUserMessageMenu(null);
  };

  const searchInConversation = (query: string) => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return [];
    return messages.map((message, index) => ({ message, index })).filter(({ message }) => message.text.toLocaleLowerCase().includes(term));
  };

  const jumpToSearchResult = (index: number) => {
    const target = conversationRef.current?.querySelector<HTMLElement>(`[data-message-index="${index}"]`);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
    setConversationMenuOpen(false);
    setConversationSearchOpen(false);
  };

  const scrollConversationToBottom = () => {
    const conversation = conversationRef.current;
    if (!conversation) return;
    conversation.scrollTo({ top: conversation.scrollHeight, behavior: "smooth" });
    setShowScrollToBottom(false);
  };

  const isChatView = section === "workspace" || section === "chat";
  const page = isChatView || section === "code" ? null : sectionData[section];

  const shareConversation = async () => {
    const conversationText = messages.map((message) => `${message.role === "user" ? "You" : "Clyrion"}: ${message.text}`).join("\n\n");
    const brandedText = `This conversation was created in Clyrion AI Workspace.
Explore Clyrion: https://clyrion.ai

${conversationText || "Start a conversation with Clyrion."}

—
Clyrion AI | Think clearly. Build what matters.`;
    try {
      if (navigator.share) await navigator.share({ title: "A conversation from Clyrion AI Workspace", text: brandedText, url: "https://clyrion.ai" });
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(brandedText);
        setNotice("Branded conversation copied to clipboard.");
      } else setNotice("Sharing is not supported in this browser.");
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") setNotice("Could not share this conversation.");
    }
    setConversationMenuOpen(false);
  };

  const archiveConversation = () => {
    if (messages.length) {
      try {
        const archived = JSON.parse(window.localStorage.getItem("clyrion-archived-conversations") || "[]");
        archived.push({ sessionId, messages, archivedAt: new Date().toISOString() });
        window.localStorage.setItem("clyrion-archived-conversations", JSON.stringify(archived));
      } catch { setNotice("Could not archive this conversation."); setConversationMenuOpen(false); return; }
    }
    startNewChat();
    setNotice("Conversation archived.");
    setConversationMenuOpen(false);
  };

  const deleteConversation = () => {
    startNewChat();
    setIsPinned(false);
    setNotice("Conversation deleted.");
    setConversationMenuOpen(false);
  };

  const openDemoConversation = (conversation: DemoConversation) => {
    const now = Date.now();
    const loadedMessages: Message[] = conversation.messages.map((message, index) => ({
      ...message,
      id: `${conversation.sessionId}-${index}`,
      createdAt: now - (conversation.messages.length - index) * 60_000,
    }));
    setSessionId(conversation.sessionId);
    window.localStorage.setItem("clyrion-session-id", conversation.sessionId);
    setMessages(loadedMessages);
    setDraft("");
    setNotice("");
    setIsSending(false);
    setConversationMenuOpen(false);
    setConversationSearchOpen(false);
    setMobileOpen(false);
  };

  const startNewChat = () => {
    const nextSessionId = crypto.randomUUID();
    setSessionId(nextSessionId);
    window.localStorage.setItem("clyrion-session-id", nextSessionId);
    setMessages([]);
    setDraft("");
    setNotice("");
    setIsSending(false);
  };

  const startVoiceRecognition = (baseDraft: string) => {
    const speechWindow = window as SpeechRecognitionWindow;
    const Recognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setNotice("Voice input is not supported in this browser. Try the latest Safari or Chrome.");
      setIsVoicePaused(false);
      return;
    }

    try {
      const recognition = new Recognition();
      voiceBaseDraftRef.current = baseDraft;
      voiceTranscriptRef.current = "";
      voiceCancelRequestedRef.current = false;
      voicePauseRequestedRef.current = false;
      recognition.lang = "en-US";
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (event) => {
        let finalizedTranscript = "";
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const result = event.results[index];
          if (result.isFinal) finalizedTranscript += result[0].transcript;
        }
        const spokenText = finalizedTranscript.trim();
        if (callModeRef.current) {
          if (spokenText) {
            callBufferRef.current = [callBufferRef.current, spokenText].filter(Boolean).join(" ").trim();
            setCallTranscript(callBufferRef.current);
          }
          const interim = Array.from(event.results).slice(event.resultIndex).map((result) => result[0]?.transcript || "").join("").trim();
          if (interim) setCallTranscript([callBufferRef.current, interim].filter(Boolean).join(" "));
          if (callTimeoutRef.current) clearTimeout(callTimeoutRef.current);
          if (callBufferRef.current.trim()) {
            callTimeoutRef.current = setTimeout(() => {
              const message = callBufferRef.current.trim();
              if (!message || !callModeRef.current || callWaitingRef.current) return;
              callWaitingRef.current = true;
              voicePauseRequestedRef.current = true;
              speechRecognitionRef.current?.stop();
              setIsListening(false);
              setCallTranscript("");
              callBufferRef.current = "";              void sendMessage(message);
            }, 1150);
          }
          return;
        }
        if (spokenText) {
          voiceTranscriptRef.current = [voiceTranscriptRef.current, spokenText].filter(Boolean).join(" ").trim();
        }
      };
      recognition.onerror = (event) => {
        if (speechRecognitionRef.current !== recognition || voicePauseRequestedRef.current || voiceCancelRequestedRef.current) return;
        speechRecognitionRef.current = null;
        setIsListening(false);
        setIsVoicePaused(false);
        if (event.error === "not-allowed") {
          setNotice("Microphone access was blocked. Allow microphone permission and try again.");
          return;
        }
        const message = event.error === "no-speech"
          ? "No speech detected. Tap the microphone and try again."
          : "Voice input stopped. Please try again.";
        setNotice(message);
      };
      recognition.onend = () => {
        if (speechRecognitionRef.current !== recognition) return;
        speechRecognitionRef.current = null;
        setIsListening(false);
        setIsVoicePaused(false);
        if (callModeRef.current) {
          if (voicePauseRequestedRef.current) setIsVoicePaused(true);
          return;
        }
        if (!voiceCancelRequestedRef.current) {
          const spoken = voiceTranscriptRef.current.trim();
          if (spoken) {
            const base = voiceBaseDraftRef.current.trimEnd();
            setDraft([base, spoken].filter(Boolean).join(base ? " " : ""));
          }
        }
        voiceTranscriptRef.current = "";
        voiceCancelRequestedRef.current = false;
      };
      speechRecognitionRef.current = recognition;
      setNotice("");
      setIsVoicePaused(false);
      setIsListening(true);
      recognition.start();
    } catch {
      speechRecognitionRef.current = null;
      setIsListening(false);
      setIsVoicePaused(false);
      setNotice("Could not start the microphone. Check microphone permission and try again.");
    }
  };

  const toggleVoiceInput = () => {
    if (isListening || isSendingRef.current) return;
    startVoiceRecognition(draft);
  };

  const confirmVoiceDictation = () => {
    if (!speechRecognitionRef.current || !isListening) return;
    voiceCancelRequestedRef.current = false;
    voicePauseRequestedRef.current = true;
    speechRecognitionRef.current.stop();
    setIsListening(false);
  };

  const cancelVoiceDictation = () => {
    if (!speechRecognitionRef.current) return;
    voiceCancelRequestedRef.current = true;
    voicePauseRequestedRef.current = true;
    voiceTranscriptRef.current = "";
    speechRecognitionRef.current.stop();
    setIsListening(false);
    setIsVoicePaused(false);
  };

  const startCallMicrophone = async () => {
    const socket = callSocketRef.current;
    const audioContext = callAudioContextRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN || !audioContext || !callSetupReadyRef.current) return;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    if (!callModeRef.current) { stream.getTracks().forEach((track) => track.stop()); return; }
    callStreamRef.current = stream;
    const source = audioContext.createMediaStreamSource(stream);
    const processor = audioContext.createScriptProcessor(4096, 1, 1);
    const silentGain = audioContext.createGain();
    silentGain.gain.value = 0;
    processor.onaudioprocess = (event) => {
      const input = event.inputBuffer.getChannelData(0);
      let energy = 0;
      for (let index = 0; index < input.length; index += 1) energy += input[index] * input[index];
      setCallAudioLevel(Math.min(1, Math.sqrt(energy / input.length) * 5.5));
      if (callMutedRef.current || !callSetupReadyRef.current || socket.readyState !== WebSocket.OPEN) return;
      const ratio = audioContext.sampleRate / 16000;
      const pcm = new Int16Array(Math.floor(input.length / ratio));
      for (let index = 0; index < pcm.length; index += 1) {
        const first = Math.floor(index * ratio);
        const last = Math.min(Math.floor((index + 1) * ratio), input.length);
        let sum = 0;
        for (let sample = first; sample < last; sample += 1) sum += input[sample];
        const clipped = Math.max(-1, Math.min(1, sum / Math.max(1, last - first)));
        pcm[index] = clipped < 0 ? clipped * 0x8000 : clipped * 0x7fff;
      }
      const bytes = new Uint8Array(pcm.buffer);
      let binary = "";
      for (let index = 0; index < bytes.length; index += 1) binary += String.fromCharCode(bytes[index]);
      socket.send(JSON.stringify({ realtimeInput: { audio: { data: btoa(binary), mimeType: "audio/pcm;rate=16000" } } }));
    };
    source.connect(processor);
    processor.connect(silentGain);
    silentGain.connect(audioContext.destination);
    callProcessorRef.current = processor;
    setCallStatus(callMutedRef.current ? "muted" : "listening");
  };

  const playCallAudio = (base64Audio: string) => {
    const audioContext = callAudioContextRef.current;
    if (!audioContext || !callSpeakerEnabledRef.current) return;
    const binary = atob(base64Audio);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    const sampleCount = Math.floor(bytes.byteLength / 2);
    if (!sampleCount) return;
    const pcm = new Int16Array(bytes.buffer, bytes.byteOffset, sampleCount);
    const buffer = audioContext.createBuffer(1, sampleCount, 24000);
    const channel = buffer.getChannelData(0);
    for (let index = 0; index < sampleCount; index += 1) channel[index] = pcm[index] / 32768;
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    const startAt = Math.max(audioContext.currentTime + 0.025, callPlaybackTimeRef.current);
    callPlaybackTimeRef.current = startAt + buffer.duration;
    callPlaybackSourcesRef.current.add(source);
    source.onended = () => {
      callPlaybackSourcesRef.current.delete(source);
      if (callPlaybackSourcesRef.current.size === 0 && callModeRef.current) {
        setIsAssistantSpeaking(false);
        setCallStatus(callMutedRef.current ? "muted" : "listening");
      }
    };
    source.start(startAt);
    setIsAssistantSpeaking(true);
    setCallStatus("speaking");
  };

  const stopCallPlayback = () => {
    for (const source of callPlaybackSourcesRef.current) { try { source.stop(); } catch { /* already stopped */ } }
    callPlaybackSourcesRef.current.clear();
    callPlaybackTimeRef.current = 0;
    setIsAssistantSpeaking(false);
  };

  const handleLiveCallMessage = (message: any) => {
    if (message?.error) {
      if (callSetupTimeoutRef.current) clearTimeout(callSetupTimeoutRef.current);
      callSetupTimeoutRef.current = null;
      const detail = typeof message.error.message === "string" ? message.error.message : "Gemini returned an unspecified Live API error.";
      setCallStatus("error");
      setNotice(`Gemini Live rejected the session: ${detail.slice(0, 280)}`);
      return;
    }
    if (message?.setupComplete) {
      if (callSetupTimeoutRef.current) clearTimeout(callSetupTimeoutRef.current);
      callSetupTimeoutRef.current = null;
      callSetupReadyRef.current = true;
      void startCallMicrophone().catch((error) => {
        setNotice(error instanceof Error && error.name === "NotAllowedError" ? "Microphone access was denied. Allow microphone access and start the call again." : "Could not start the microphone. Check your browser permissions and try again.");
        endVoiceCall();
      });
      return;
    }
    if (message?.serverContent) {
      const content = message.serverContent;
      if (typeof content.inputTranscription?.text === "string" && content.inputTranscription.text.trim()) setCallTranscript((current) => (current + " " + content.inputTranscription.text.trim()).trim());
      if (typeof content.outputTranscription?.text === "string" && content.outputTranscription.text.trim()) setAssistantCallTranscript((current) => (current + " " + content.outputTranscription.text.trim()).trim());
      for (const part of content.modelTurn?.parts || []) if (typeof part.inlineData?.data === "string") playCallAudio(part.inlineData.data);
      if (content.interrupted) stopCallPlayback();
      if (content.turnComplete && callPlaybackSourcesRef.current.size === 0) { setIsAssistantSpeaking(false); setCallStatus(callMutedRef.current ? "muted" : "listening"); }
    }
    if (message?.toolCall?.functionCalls?.length) {
      const socket = callSocketRef.current;
      void Promise.all(message.toolCall.functionCalls.map(async (call: any) => {
        try {
          const response = await fetch("/api/voice/action", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ workflow: call.args?.workflow || call.name, payload: call.args?.payload || call.args || {} }) });
          const result = await response.json();
          return { id: call.id, name: call.name, response: response.ok ? { result } : { error: result.error || "Workflow unavailable." } };
        } catch { return { id: call.id, name: call.name, response: { error: "Could not reach the workflow service." } }; }
      })).then((functionResponses) => {
        if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ toolResponse: { functionResponses } }));
      });
    }
  };

  const sendCallText = () => {
    const text = callDraft.trim();
    const socket = callSocketRef.current;
    if (!text || !socket || socket.readyState !== WebSocket.OPEN || !callSetupReadyRef.current) return;
    socket.send(JSON.stringify({ clientContent: { turns: [{ role: "user", parts: [{ text }] }], turnComplete: true } }));
    setCallDraft("");
    if (callTextareaRef.current) {
      callTextareaRef.current.style.height = "42px";
      callTextareaRef.current.style.overflowY = "hidden";
    }
  };

  const beginVoiceCall = async () => {
    if (isSendingRef.current || callModeRef.current) return;
    callModeRef.current = true;
    callSetupReadyRef.current = false;
    callMutedRef.current = false;
    callSpeakerEnabledRef.current = true;
    setCallTranscript("");
    setAssistantCallTranscript("");
    setCallDraft("");
    setCallAudioLevel(0);
    setIsCallMuted(false);
    setIsSpeakerEnabled(true);
    setIsAssistantSpeaking(false);
    setCallStatus("connecting");
    setIsVoicePaused(false);
    setIsVoiceCall(true);
    setNotice("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Microphone access is not available in this browser.");
      const audioContext = new AudioContext();
      callAudioContextRef.current = audioContext;
      await audioContext.resume();
      const tokenResponse = await fetch("/api/voice/token", { method: "POST" });
      const tokenData = await tokenResponse.json();
      if (!tokenResponse.ok || typeof tokenData.token !== "string") throw new Error(tokenData.error || "Gemini Live is not configured. Add GEMINI_API_KEY in Vercel.");
      const socketUrl = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=" + encodeURIComponent(tokenData.token);
      const socket = new WebSocket(socketUrl);
      callSocketRef.current = socket;
      socket.onopen = () => {
        socket.send(JSON.stringify({ setup: {
          model: "models/" + (typeof tokenData.model === "string" ? tokenData.model : "gemini-3.8-live"),
          generationConfig: { responseModalities: ["AUDIO"] },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: { parts: [{ text: typeof tokenData.knowledge?.systemInstruction === "string" ? tokenData.knowledge.systemInstruction : "You are Aabd, the AI assistant inside Clyrion. Respond naturally and concisely in the user\u0027s language." }] },
          tools: [{ functionDeclarations: [{ name: "trigger_clyrion_workflow", description: "Run an explicitly requested Clyrion backend action through the connected n8n workflow.", parameters: { type: "OBJECT", properties: { workflow: { type: "STRING", description: "Workflow or action identifier." }, payload: { type: "OBJECT", description: "Structured workflow input." } }, required: ["workflow"] } }] }],
        } }));
      };
      callSetupTimeoutRef.current = setTimeout(() => {
        if (callModeRef.current && !callSetupReadyRef.current) {
          setCallStatus("error");
          setNotice("Gemini Live did not confirm the session setup within 15 seconds. Check the connection and try again.");
        }
      }, 15000);
      socket.onmessage = async (event) => {
        let raw: string;
        try {
          if (typeof event.data === "string") raw = event.data;
          else if (event.data instanceof Blob) raw = await event.data.text();
          else if (event.data instanceof ArrayBuffer) raw = new TextDecoder().decode(event.data);
          else throw new Error("Unsupported WebSocket frame type");
        } catch (error) {
          console.error("Gemini Live frame decoding failed:", error instanceof Error ? error.message : "Unknown decoding error");
          if (callModeRef.current) {
            setCallStatus("error");
            setNotice("Gemini Live returned a frame format this browser could not decode. Check the connection and try a new call.");
          }
          return;
        }

        let message: any;
        try {
          message = JSON.parse(raw);
        } catch (error) {
          console.error("Gemini Live returned non-JSON data:", JSON.stringify({
            frameLength: raw.length,
            parseError: error instanceof Error ? error.message : "Invalid JSON",
          }));
          if (callModeRef.current) {
            setCallStatus("error");
            setNotice("Gemini Live returned data that was not valid JSON. Check the selected Live model and WebSocket protocol.");
          }
          return;
        }

        try {
          handleLiveCallMessage(message);
        } catch (error) {
          console.error("Gemini Live message handling failed:", error instanceof Error ? error.message : "Unknown message handling error");
          if (callModeRef.current) {
            setCallStatus("error");
            setNotice("Gemini Live connected, but Clyrion could not process its setup response. Check the browser console for details.");
          }
        }
      };
      socket.onerror = () => { if (callModeRef.current) { setCallStatus("error"); setNotice("Gemini Live WebSocket failed before the session was ready. Check the API key, model access, and network connection."); } };
      socket.onclose = (event) => {
        if (callSetupTimeoutRef.current) clearTimeout(callSetupTimeoutRef.current);
        callSetupTimeoutRef.current = null;
        if (callModeRef.current) {
          setCallStatus("error");
          setNotice(`Gemini Live closed the connection (code ${event.code}${event.reason ? `: ${event.reason.slice(0, 180)}` : ""}). Start a new call to reconnect.`);
        }
      };
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not start a Gemini Live call.");
      endVoiceCall();
    }
  };

  const endVoiceCall = () => {
    callModeRef.current = false;
    callSetupReadyRef.current = false;
    if (callTimeoutRef.current) clearTimeout(callTimeoutRef.current);
    callTimeoutRef.current = null;
    if (callSetupTimeoutRef.current) clearTimeout(callSetupTimeoutRef.current);
    callSetupTimeoutRef.current = null;
    speechRecognitionRef.current?.stop();
    speechRecognitionRef.current = null;
    callSocketRef.current?.close();
    callSocketRef.current = null;
    callProcessorRef.current?.disconnect();
    callProcessorRef.current = null;
    callStreamRef.current?.getTracks().forEach((track) => track.stop());
    callStreamRef.current = null;
    stopCallPlayback();
    const audioContext = callAudioContextRef.current;
    callAudioContextRef.current = null;
    if (audioContext && audioContext.state !== "closed") void audioContext.close();
    setIsVoiceCall(false);
    setIsListening(false);
    setIsVoicePaused(false);
    setIsCallMuted(false);
    setIsAssistantSpeaking(false);
    setCallAudioLevel(0);
    setCallStatus("connecting");
  };

  const toggleCallMute = () => {
    const nextMuted = !callMutedRef.current;
    callMutedRef.current = nextMuted;
    setIsCallMuted(nextMuted);
    setCallStatus(nextMuted ? "muted" : (isAssistantSpeaking ? "speaking" : "listening"));
  };

  const toggleCallSpeaker = () => {
    const nextEnabled = !callSpeakerEnabledRef.current;
    callSpeakerEnabledRef.current = nextEnabled;
    setIsSpeakerEnabled(nextEnabled);
    if (!nextEnabled) stopCallPlayback();
  };

  useEffect(() => () => {
    callModeRef.current = false;
    callSocketRef.current?.close();
    callProcessorRef.current?.disconnect();
    callStreamRef.current?.getTracks().forEach((track) => track.stop());
    for (const source of callPlaybackSourcesRef.current) { try { source.stop(); } catch { /* already stopped */ } }
    const audioContext = callAudioContextRef.current;
    if (audioContext && audioContext.state !== "closed") void audioContext.close();
  }, []);

  const sendMessage = async (messageOverride?: string) => {
    const value = (messageOverride ?? draft).trim();
    if (!value || isSendingRef.current) return;

    // Lock synchronously so rapid taps cannot submit duplicate messages or
    // leave the composer permanently stuck.
    isSendingRef.current = true;
    setIsSending(true);

    try {
      const activeSessionId =
        sessionId ||
        window.localStorage.getItem("clyrion-session-id") ||
        crypto.randomUUID();

      setSessionId(activeSessionId);
      window.localStorage.setItem("clyrion-session-id", activeSessionId);
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "user", text: value, createdAt: Date.now() }]);
      setDraft("");
      setNotice("");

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

      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", text: data.reply }]);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong. Please try again.";
      setNotice(message);
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
    }
  };

  if (!profileLoaded || !hasProfile) {
    return <div className="cl-onboarding-loading" aria-label="Loading your workspace"><img src="/clyrion-mark-red.svg" alt="Clyrion" /></div>;
  }

  return (
    <div className={`cl-app ${collapsed ? "is-collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Almarai:wght@400;700;800&family=DM+Sans:wght@400;500;600&family=Lora:wght@500;600&display=swap');

        /* Tokens shared with the home-page 3D dashboard */
        .cl-app{--bg:#212121;--side:#171717;--panel:#2a2a2a;--line:rgba(255,255,255,.07);--text:#F1F1F1;--red:#B41F1F;--red2:#E45B55;--blush:#F2C7BD;position:fixed;top:var(--cl-viewport-top,0px);right:0;bottom:auto;left:0;display:flex;gap:12px;width:100%;height:var(--cl-viewport-height,100dvh);min-height:0;overflow:hidden;overscroll-behavior:none;padding:12px;background:#000000;color:var(--text);font-family:"DM Sans","Almarai",system-ui,sans-serif;font-size:14px}
        .cl-app *{box-sizing:border-box}
        .cl-app button{font-family:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
        .cl-app h1,.cl-app h2,.cl-app strong.cl-serif{font-family:"Lora",Georgia,serif}

        /* Sidebar */
        .cl-sidebar{width:clamp(270px,20.75vw,398px);flex:0 0 clamp(270px,20.75vw,398px);position:sticky;top:0;height:var(--cl-viewport-height,100dvh);margin:-12px 0 -12px -12px;display:flex;flex-direction:column;gap:4px;padding:12px 8px 14px;overflow:auto;background:#000000;border:0;border-right:1px solid rgba(255,255,255,.12);border-radius:0;transition:width .2s,flex-basis .2s}
        .cl-app.is-collapsed .cl-sidebar{width:52px;flex-basis:52px}
        .cl-brand{display:flex;align-items:center;gap:10px;padding:2px 8px 18px;min-width:0;min-height:48px}
        .cl-brand img{width:30px;height:30px;object-fit:contain;flex:none}
        .cl-brand strong{font:600 21px/1.15 "Lora",Georgia,serif;color:#f5f5f5;letter-spacing:-.01em}
        .cl-collapse{margin-left:auto;width:32px;height:32px;display:grid;place-items:center;border:0;border-radius:8px;background:transparent;color:rgba(255,255,255,.68);font-size:17px}
        .cl-collapse:hover{background:rgba(255,255,255,.06);color:rgba(255,255,255,.85)}
        .cl-new{height:42px;min-height:42px;width:100%;display:flex;align-items:center;gap:10px;padding:0 12px;border:0;border-radius:10px;background:#1b1b1b;color:rgba(255,255,255,.94);font-size:14px;font-weight:500;text-align:left}
        .cl-new:hover{background:rgba(255,255,255,.06)}
        .cl-new .cl-plus{font-size:20px;line-height:1;color:rgba(255,255,255,.92)}
        .cl-side-label{margin:18px 10px 6px;color:rgba(255,255,255,.58);font-size:12px;font-weight:500;letter-spacing:0}
        .cl-recent-toggle{display:flex;align-items:center;justify-content:space-between;width:calc(100% - 20px);margin:18px 10px 6px;padding:0;border:0;background:transparent;color:rgba(255,255,255,.58);font:inherit;font-size:12px;font-weight:500;letter-spacing:0;text-align:left;cursor:pointer}
        .cl-recent-toggle svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;transition:transform .16s ease}
        .cl-recent-toggle svg.is-open{transform:rotate(90deg)}
        .cl-recent-toggle:hover{color:rgba(255,255,255,.9)}
        .cl-nav{display:flex;flex-direction:column;gap:2px}
        .cl-nav a,.cl-side-action{height:40px;min-height:40px;width:100%;display:flex;align-items:center;gap:12px;padding:0 12px;border:0;border-radius:9px;background:transparent;color:rgba(255,255,255,.78);text-decoration:none;font-size:14px;font-weight:400;text-align:left;transition:background .15s,color .15s}
        .cl-nav a:hover,.cl-side-action:hover{background:#171717;color:#fff}
        .cl-nav a.active{background:#1b1b1b;color:#fff}
        .cl-icon{width:18px;height:18px;flex:none;display:inline-grid;place-items:center}
        .cl-icon svg,.cl-icon img{width:18px;height:18px;object-fit:contain}
        .cl-recent{display:flex;flex-direction:column;gap:2px;min-height:0}
        .cl-recent button{height:40px;min-height:40px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:rgba(255,255,255,.78);text-align:left;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .cl-recent button:hover{background:#171717;color:#fff}
        .cl-side-bottom{margin-top:auto}
        .cl-account-wrap{position:relative;padding-top:8px;border-top:1px solid rgba(255,255,255,.07)}
        .cl-profile{display:flex;align-items:center;gap:10px;min-width:0;flex:1;padding:10px 8px;border:0;border-radius:10px;background:transparent;color:inherit;text-align:left;cursor:pointer}.cl-profile>div:nth-child(2){min-width:0;overflow:hidden}.cl-profile b,.cl-profile small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cl-account-menu-trigger{width:30px;height:36px;flex:none;display:grid;place-items:center;border:0;border-radius:8px;background:transparent;color:rgba(255,255,255,.56)}.cl-account-menu-trigger:hover{background:#1b1b1b;color:#fff}
        .cl-profile:hover{background:#1b1b1b}
        .cl-avatar{width:32px;height:32px;flex:none;overflow:hidden;display:grid;place-items:center;border-radius:50%;background:linear-gradient(135deg,#B41F1F,#6d1313);color:#fff;font-size:11px;font-weight:600}.cl-avatar img{width:100%;height:100%;object-fit:cover}
        .cl-profile b{display:block;color:rgba(255,255,255,.85);font-size:12px;font-weight:500}
        .cl-profile small{display:block;margin-top:2px;color:rgba(255,255,255,.4);font-size:11px}
        .cl-account-chevron{width:17px;height:17px;margin-left:auto;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;color:rgba(255,255,255,.56)}
        .cl-account-menu{position:absolute;z-index:80;left:0;bottom:calc(100% + 8px);width:100%;min-width:190px;padding:6px;border:1px solid rgba(255,255,255,.09);border-radius:12px;background:#202020;box-shadow:0 12px 36px rgba(0,0,0,.42)}
        .cl-account-menu button{display:flex;align-items:center;gap:10px;width:100%;height:38px;padding:0 10px;border:0;border-radius:8px;background:transparent;color:rgba(255,255,255,.82);font-size:13px;text-align:left}
        .cl-account-menu button:hover{background:#2b2b2b;color:#fff}
        .cl-account-menu .cl-icon{width:17px;height:17px}
        .cl-account-menu .cl-icon svg{width:17px;height:17px}
        .cl-account-menu button>svg:not(.cl-icon svg){width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}

        .cl-app.is-collapsed .cl-brand strong,.cl-app.is-collapsed .cl-new span:not(.cl-plus),.cl-app.is-collapsed .cl-side-label,.cl-app.is-collapsed .cl-nav a span:not(.cl-icon),.cl-app.is-collapsed .cl-side-action span:not(.cl-icon),.cl-app.is-collapsed .cl-recent,.cl-app.is-collapsed .cl-profile>div:not(.cl-avatar),.cl-app.is-collapsed .cl-account-chevron,.cl-app.is-collapsed .cl-account-menu-trigger{display:none}
        .cl-brand-toggle{display:none}.cl-app.is-collapsed .cl-brand{justify-content:center;gap:0;padding:4px 0 12px}.cl-app.is-collapsed .cl-brand>img,.cl-app.is-collapsed .cl-collapse{display:none}.cl-app.is-collapsed .cl-brand-toggle{position:relative;display:grid;place-items:center;width:38px;height:38px;flex:none;padding:0;border:0;border-radius:10px;background:transparent;color:rgba(255,255,255,.82);cursor:pointer}.cl-brand-toggle img{width:24px;height:24px;object-fit:contain;transition:opacity .14s}.cl-brand-toggle svg{position:absolute;width:22px;height:22px;opacity:0;transition:opacity .14s}.cl-brand-toggle:hover{background:#1b1b1b}.cl-brand-toggle:hover img{opacity:0}.cl-brand-toggle:hover svg{opacity:1}.cl-brand-toggle:focus-visible{outline:2px solid rgba(255,255,255,.65);outline-offset:2px}
        .cl-app.is-collapsed .cl-new,.cl-app.is-collapsed .cl-nav a,.cl-app.is-collapsed .cl-side-action{justify-content:center;padding:0}
        .cl-app.is-collapsed .cl-profile{justify-content:center}
        /* Compact, ChatGPT-style collapsed rail */
        .cl-app.is-collapsed .cl-sidebar{padding:8px 4px 8px;gap:2px;border-right:1px solid rgba(255,255,255,.08)}
        .cl-app.is-collapsed .cl-brand{min-height:0;padding:0 0 6px}
        .cl-app.is-collapsed .cl-brand-toggle{width:42px;height:42px;border-radius:10px}
        .cl-app.is-collapsed .cl-brand-toggle:hover{background:rgba(255,255,255,.10)}
        .cl-app.is-collapsed .cl-new,
        .cl-app.is-collapsed .cl-nav a,
        .cl-app.is-collapsed .cl-side-action{width:42px;height:42px;min-height:42px;margin:0 auto;padding:0;border:0;border-radius:10px;background:transparent;color:rgba(255,255,255,.76);display:flex;align-items:center;justify-content:center;transition:background .15s ease,color .15s ease}
        .cl-app.is-collapsed .cl-new:hover,
        .cl-app.is-collapsed .cl-nav a:hover,
        .cl-app.is-collapsed .cl-side-action:hover{background:rgba(255,255,255,.10);color:#fff}
        .cl-app.is-collapsed .cl-nav a.active{background:rgba(255,255,255,.10);color:#fff}
        .cl-app.is-collapsed .cl-nav{gap:4px}
        .cl-app.is-collapsed .cl-new .cl-plus{font-size:21px;line-height:1}
        .cl-app.is-collapsed .cl-icon,
        .cl-app.is-collapsed .cl-icon svg{width:19px;height:19px}
        .cl-app.is-collapsed .cl-side-bottom{width:100%}
        .cl-app.is-collapsed .cl-side-footer{padding:4px 0}
        .cl-app.is-collapsed .cl-profile{width:42px;height:42px;margin:0 auto;padding:4px;border-radius:10px;background:transparent}
        .cl-app.is-collapsed .cl-profile:hover{background:rgba(255,255,255,.10)}
        .cl-app.is-collapsed .cl-avatar{width:28px;height:28px;font-size:10px}

        /* Main column */
        .cl-main{position:relative;min-width:0;flex:1;display:flex;flex-direction:column;gap:12px;height:100%;min-height:0;overflow:hidden;background:transparent}
        .cl-topbar{position:relative;z-index:10;height:44px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 4px}
        .cl-top-left{display:flex;align-items:center;gap:12px}
        .cl-mobile-toggle{display:none}
        .cl-mobile-toggle{position:relative;isolation:isolate;overflow:hidden;border:1px solid rgba(255,255,255,.13);background:rgba(32,32,32,.22);-webkit-backdrop-filter:blur(28px) saturate(165%);backdrop-filter:blur(28px) saturate(165%);box-shadow:0 3px 12px rgba(0,0,0,.12);border-radius:50%;color:rgba(255,255,255,.94);transition:background .2s,border-color .2s,transform .2s}
        .cl-mobile-toggle:before{content:none}
        .cl-mobile-toggle:active{background:rgba(70,70,70,.58);box-shadow:0 2px 8px rgba(0,0,0,.18)}
        .cl-mobile-toggle:active{transform:scale(.94);background:rgba(255,255,255,.18)}
        .cl-breadcrumb{font-size:14px;font-weight:600;color:rgba(255,255,255,.8)}
        .cl-top-right{display:flex;align-items:center;gap:14px}
        .cl-chat-action{position:relative;isolation:isolate;overflow:hidden;width:36px;height:36px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.14);border-radius:50%;background:rgba(42,42,42,.42);-webkit-backdrop-filter:blur(24px) saturate(155%);backdrop-filter:blur(24px) saturate(155%);box-shadow:0 3px 12px rgba(0,0,0,.16);color:rgba(255,255,255,.92);transition:background .2s,border-color .2s,transform .2s}
        .cl-chat-action:before{content:none}
        .cl-chat-action svg{position:relative;z-index:1}
        .cl-chat-action:hover{background:rgba(75,75,75,.34);border-color:rgba(255,255,255,.22);color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.16)}
        .cl-chat-action:active{transform:scale(.94)}
        .cl-chat-menu-wrap{position:relative;display:flex;align-items:center;gap:8px;padding:3px;transform:translateY(5px);border:0;border-radius:0;background:transparent;box-shadow:none}
        .cl-chat-menu-wrap .cl-chat-action{position:relative;isolation:isolate;width:42px;height:42px;border:1px solid rgba(255,255,255,.13);border-radius:50%;background:rgba(32,32,32,.22);-webkit-backdrop-filter:blur(28px) saturate(165%);backdrop-filter:blur(28px) saturate(165%);box-shadow:0 3px 12px rgba(0,0,0,.12);color:rgba(255,255,255,.94)}
        .cl-chat-menu-wrap .cl-chat-action:before{content:none}
        .cl-chat-menu-wrap .cl-chat-action svg{width:22px;height:22px}
        .cl-chat-menu-wrap .cl-chat-action:first-child{border-right:0;border-radius:50%}
        .cl-chat-menu-wrap .cl-chat-action:last-of-type{border-radius:50%}
        .cl-mobile-toggle{box-sizing:border-box;width:42px!important;height:42px!important;min-width:42px;min-height:42px;max-width:42px;max-height:42px;flex:0 0 42px;padding:0;display:grid;place-items:center;border-radius:50%;transform:translateY(5px)}
        .cl-mobile-toggle svg{display:block;width:22px;height:22px;flex:none}
        .cl-chat-menu{position:absolute;isolation:isolate;overflow:hidden;top:44px;right:0;z-index:70;width:232px;padding:8px;border:1px solid rgba(255,255,255,.3);border-radius:20px;background:radial-gradient(130% 75% at 8% 0%,rgba(255,255,255,.22),transparent 52%),linear-gradient(145deg,rgba(48,48,48,.76),rgba(17,17,17,.82));-webkit-backdrop-filter:blur(36px) saturate(220%);backdrop-filter:blur(36px) saturate(220%);box-shadow:inset 0 1px 1px rgba(255,255,255,.38),inset 0 -1px 0 rgba(255,255,255,.08),0 2px 5px rgba(0,0,0,.18),0 22px 60px rgba(0,0,0,.52);animation:cl-liquid-in .2s cubic-bezier(.2,.8,.2,1)}
        .cl-chat-menu:before{content:"";position:absolute;inset:1px;border-radius:inherit;pointer-events:none;background:linear-gradient(120deg,rgba(255,255,255,.25),transparent 24%,transparent 70%,rgba(255,255,255,.08));z-index:-1}
        @keyframes cl-liquid-in{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
        .cl-chat-menu button{width:100%;display:flex;align-items:center;gap:10px;padding:11px;border:0;border-radius:11px;background:transparent;color:rgba(255,255,255,.9);font-size:12px;text-align:left;transition:background .18s,color .18s}
        .cl-chat-menu button:hover{background:linear-gradient(110deg,rgba(255,255,255,.18),rgba(255,255,255,.07));box-shadow:inset 0 1px 0 rgba(255,255,255,.18);color:#fff}
        .cl-topbar{position:relative;z-index:90;overflow:visible}
        .cl-chat-menu-wrap{position:relative;z-index:120}
        .cl-chat-menu{isolation:isolate;z-index:121!important;background:#171717!important;background-color:#171717!important;background-image:none!important;opacity:1!important;overflow:hidden}
        .cl-chat-menu:before{content:""!important;position:absolute;inset:0;z-index:0;border-radius:inherit;background:#171717!important;opacity:1!important;pointer-events:none}
        .cl-chat-menu>*{position:relative;z-index:1}
        .cl-chat-menu{position:absolute;top:calc(100% + 10px);right:0;z-index:100;width:284px;max-width:calc(100vw - 24px);padding:10px;border:1px solid rgba(255,255,255,.18);border-radius:18px;background:#171717!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;box-shadow:0 20px 56px rgba(0,0,0,.78),inset 0 1px 0 rgba(255,255,255,.07)}
        .cl-chat-menu:before{content:none}
        .cl-chat-menu button{min-height:46px;padding:11px 12px;border-radius:11px;color:rgba(255,255,255,.92);font-size:15px;font-weight:500;line-height:1.35;gap:12px}
        .cl-chat-menu button svg{width:19px;height:19px;flex:0 0 19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;opacity:.94}
        .cl-chat-menu button:hover{background:rgba(255,255,255,.09);box-shadow:none;color:#fff}
        .cl-chat-menu .cl-search-action{color:#fff;font-weight:600}
        .cl-search-panel{padding:7px 4px 5px}
        .cl-search-panel input{width:100%;height:42px;padding:0 12px;border:1px solid rgba(255,255,255,.16);border-radius:10px;outline:none;background:rgba(255,255,255,.07);color:#fff;font:16px "DM Sans",system-ui,sans-serif;box-sizing:border-box}
        .cl-search-panel input:focus{border-color:rgba(255,255,255,.3)}
        .cl-search-results{display:flex;flex-direction:column;gap:3px;max-height:220px;overflow:auto;margin-top:7px}
        .cl-search-results button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left}
        .cl-search-results button small{color:rgba(255,255,255,.52);font-size:12px}
        .cl-search-results button span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:rgba(255,255,255,.84);font-size:13px;line-height:1.45}
        .cl-search-results p{margin:8px 10px;color:rgba(255,255,255,.55);font-size:13px}
        .cl-chat-menu button.danger{color:#f07878}
        .cl-chat-menu .cl-menu-separator{height:1px;margin:5px 4px;background:var(--line)}
        .cl-chat-menu .cl-menu-check{margin-left:auto;color:#a3e6a3;font-size:11px}

        .cl-status{display:flex;align-items:center;gap:8px;color:rgba(255,255,255,.4);font-size:11px}
        .cl-status i{width:8px;height:8px;border-radius:50%;background:#4ADE80;box-shadow:0 0 8px rgba(74,222,128,.55)}
        .cl-connect{display:inline-flex;align-items:center;padding:9px 18px;border-radius:999px;background:#F0F0F0;color:#171717;font-size:13px;font-weight:600;text-decoration:none}
        .cl-connect:hover{background:#fff}
        .cl-top-avatar{width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:linear-gradient(135deg,#B41F1F,#6d1313);color:#fff;font-size:11px;font-weight:600}

        /* Chat view */
        .cl-workspace{position:relative;z-index:10;flex:1 1 0;min-width:0;min-height:0;height:auto;overflow:hidden;display:flex;flex-direction:column;align-items:center;padding:0 24px;background:transparent;border:0;border-radius:0;touch-action:pan-y}
        .cl-conversation{width:min(100%,820px);flex:1 1 0;min-width:0;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;display:flex;flex-direction:column;padding:36px 4px 22px}
        .cl-scroll-bottom{position:absolute;z-index:5;left:50%;bottom:102px;transform:translateX(-50%);width:38px;height:38px;display:grid;place-items:center;border:1px solid rgba(255,255,255,.16);border-radius:50%;background:rgba(42,42,42,.82);-webkit-backdrop-filter:blur(22px) saturate(150%);backdrop-filter:blur(22px) saturate(150%);color:rgba(255,255,255,.9);box-shadow:0 5px 18px rgba(0,0,0,.28);cursor:pointer;transition:background .2s,border-color .2s,opacity .2s}
        .cl-scroll-bottom:hover{background:rgba(65,65,65,.94);border-color:rgba(255,255,255,.28)}
        .cl-scroll-bottom svg{width:17px;height:17px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round}
        @media(max-width:767px){.cl-scroll-bottom{bottom:100px}}
        .cl-conversation:not([data-hydrated="true"]){visibility:hidden}
        .cl-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px 10px 50px}
        .cl-orb{width:49px;height:49px;display:grid;place-items:center;border-radius:16px;background:linear-gradient(145deg,#B41F1F,#6d1313);color:#fff;font:500 25px "Lora",serif;box-shadow:0 8px 25px rgba(180,31,31,.3)}
        .cl-empty-logo{display:block;width:96px;height:96px;object-fit:contain;background:transparent;flex:none}
        .cl-empty-title{margin:18px 0 0;font:500 22px/1.3 "Lora",Georgia,serif;letter-spacing:.01em;color:rgba(255,255,255,.82)}
        .cl-empty p{max-width:440px;margin:0;color:rgba(255,255,255,.45);font-size:13.5px;line-height:1.7}        .cl-suggestions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;width:min(100%,560px);margin-top:25px}
        .cl-suggestions button{min-height:54px;padding:10px 14px;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:rgba(255,255,255,.03);color:rgba(255,255,255,.7);text-align:left;font-size:13px;line-height:1.45;transition:border-color .15s,background .15s}
        .cl-suggestions button:hover{border-color:rgba(228,91,85,.5);background:rgba(255,255,255,.05);color:#fff}
        .cl-suggestions button span{float:right;color:var(--red2)}
        .cl-message{max-width:86%;margin:0 0 20px;padding:13px 16px;border-radius:15px;font-family:"Lora","Almarai",Georgia,serif;font-size:16px;line-height:1.75;white-space:pre-wrap}
        .cl-message.user{align-self:flex-end;background:var(--red);color:#fff;border:1px solid rgba(255,255,255,.12);border-radius:22px}
        .cl-user-message-wrap{position:relative;align-self:flex-end;max-width:86%;transition:transform .18s cubic-bezier(.2,.8,.2,1),filter .18s}.cl-user-message-wrap.is-editing{z-index:12}
        .cl-user-message-wrap .cl-message.user{max-width:100%;margin:0;cursor:context-menu;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:pan-y;transition:transform .18s cubic-bezier(.2,.8,.2,1),box-shadow .18s,filter .18s}
        .cl-inline-edit-textarea{display:block;width:100%;min-width:0;box-sizing:border-box;resize:none;overflow:hidden;outline:none;font:inherit;line-height:inherit;white-space:pre-wrap;overflow-wrap:anywhere;border-color:rgba(255,255,255,.2);-webkit-user-select:text;user-select:text;cursor:text}
        .cl-inline-edit-textarea:focus{box-shadow:0 0 0 1px rgba(255,255,255,.16)}
        @media(max-width:767px){.cl-inline-edit-textarea{font-size:16px!important;line-height:1.7!important}.cl-main input,.cl-main textarea,.cl-main select{font-size:16px!important}}
        .cl-user-message-wrap.is-pressed .cl-message.user,.cl-user-message-wrap.is-menu-open .cl-message.user{transform:scale(1.035);box-shadow:0 9px 28px rgba(0,0,0,.34),0 0 0 1px rgba(255,255,255,.16);filter:brightness(1.12);animation:cl-message-haptic .22s ease-out}
        @keyframes cl-message-haptic{0%{transform:scale(1)}35%{transform:scale(1.045) translateX(-1px)}65%{transform:scale(1.035) translateX(1px)}100%{transform:scale(1.035) translateX(0)}}
        .cl-user-prompt-menu{position:absolute;right:0;top:calc(100% + 10px);z-index:35;width:224px;padding:7px;border:1px solid rgba(255,255,255,.16);border-radius:18px;background:rgba(28,28,30,.98);box-shadow:0 18px 48px rgba(0,0,0,.58),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(30px) saturate(160%);-webkit-backdrop-filter:blur(30px) saturate(160%);font-family:"DM Sans",system-ui,sans-serif;animation:cl-prompt-menu-in .18s cubic-bezier(.2,.8,.2,1)}
        @keyframes cl-prompt-menu-in{from{opacity:0;transform:translateY(-5px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
        .cl-user-prompt-date{padding:7px 9px 9px;color:rgba(255,255,255,.52);font-size:11px;line-height:1.4;border-bottom:1px solid rgba(255,255,255,.1);margin-bottom:5px}
        .cl-user-prompt-menu button{display:flex;width:100%;min-height:43px;align-items:center;gap:9px;padding:10px 12px;border:0;border-radius:11px;background:transparent;color:rgba(255,255,255,.92);font-size:14px;font-weight:500;text-align:left;cursor:pointer;transition:background .15s}
        .cl-user-prompt-menu button:hover,.cl-user-prompt-menu button:active{background:rgba(255,255,255,.1)}
        .cl-user-prompt-menu button.danger{color:#ff8d8d}
        .cl-user-prompt-menu button svg{width:15px;height:15px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
        .cl-message.assistant{align-self:flex-start;padding-left:0;color:rgba(255,255,255,.85)}
        .cl-message-actions{display:flex;align-items:center;gap:5px;margin-top:10px;padding-top:2px;font-family:"DM Sans",system-ui,sans-serif}
        .cl-message-actions button{width:29px;height:29px;display:grid;place-items:center;padding:0;border:0;border-radius:0;background:transparent;color:rgba(255,255,255,.42);box-shadow:none;outline:none;-webkit-tap-highlight-color:transparent;cursor:pointer;transition:color .16s}
        .cl-message-actions button:hover,.cl-message-actions button:active{color:rgba(255,255,255,.92);background:transparent;border:0;box-shadow:none}
        .cl-message-actions button:focus,.cl-message-actions button:focus-visible{outline:none;box-shadow:none}
        .cl-message-actions button.is-selected{color:var(--red2);background:transparent;border:0;box-shadow:none}
        .cl-message-actions svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
        @media(min-width:768px){.cl-message-actions{display:none}}
        @media(max-width:767px){.cl-message-actions{gap:3px;margin-top:8px}.cl-message-actions button{width:30px;height:30px}}
        .cl-thinking-status{align-self:flex-start;display:flex;align-items:center;gap:9px;margin:0 0 20px;padding:3px 0;color:rgba(255,255,255,.48);font:12px/1.5 "DM Sans",system-ui,sans-serif;letter-spacing:.01em;animation:cl-status-in .22s ease-out}
        .cl-thinking-status img{width:30px;height:30px;flex:none;object-fit:contain;display:block}
        .cl-thinking-dot{width:8px;height:8px;flex:none;border-radius:50%;background:#E45B55;animation:cl-dot-pulse 1s ease-in-out infinite}
        .cl-call-thinking-dot{width:12px;height:12px}
        @keyframes cl-dot-pulse{0%,100%{opacity:.22;transform:scale(.82)}50%{opacity:1;transform:scale(1)}}
        .cl-thinking-status span{color:rgba(255,255,255,.68)}
        @keyframes cl-status-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
        .cl-assistant-content{width:100%;min-width:0}
        .cl-message-text{white-space:pre-wrap;overflow-wrap:anywhere}
        .cl-message-text+.cl-message-text{margin-top:10px}
        .cl-code-block{width:100%;max-width:100%;margin:14px 0;padding:0;overflow:hidden;border:1px solid rgba(255,255,255,.09);border-radius:12px;background:#10131b}
        .cl-code-language{padding:8px 13px;border-bottom:1px solid rgba(255,255,255,.08);color:#8b93a7;font:11px/1.4 "DM Sans",system-ui,sans-serif;letter-spacing:.04em;text-transform:lowercase}
        .cl-code-block pre{margin:0;padding:14px 16px;overflow-x:auto;color:#d6deeb;font:12.5px/1.75 ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;tab-size:2}
        .cl-code-block code{font:inherit;white-space:pre}
        .cl-code-block .keyword{color:#78a9ff}
        .cl-code-block .string{color:#f28ab2}
        .cl-code-block .number{color:#f4cf70}
        .cl-code-block .tag{color:#78a9ff}
        .cl-code-block .attribute{color:#f4cf70}
        .cl-code-block .comment{color:#78839a;font-style:italic}
        .cl-code-block .punctuation{color:#c5a0e8}

        .cl-notice{width:min(100%,820px);margin:0 0 12px;padding:10px 14px;border-radius:10px;background:rgba(180,31,31,.1);border:1px solid rgba(228,91,85,.25);color:var(--blush);font-size:12px;line-height:1.5}
        .cl-composer-wrap{position:relative;z-index:10;width:min(100%,680px);flex:none;padding:8px 0 18px}
        .cl-composer{position:relative;z-index:6;isolation:isolate;overflow:visible;display:flex;touch-action:manipulation;align-items:center;gap:7px;min-height:58px;padding:6px 9px;border:1px solid rgba(255,255,255,.14);border-radius:25px;background:rgba(23,23,23,.70);-webkit-backdrop-filter:blur(12px) saturate(150%);backdrop-filter:blur(12px) saturate(150%);box-shadow:0 8px 28px rgba(0,0,0,.2);cursor:text;transition:border-color .25s,background .25s,box-shadow .25s}
        .cl-composer:before{content:none}
        .cl-composer:after{content:none}
        .cl-composer>*{position:relative;z-index:1}
        .cl-composer:focus-within{border-color:rgba(255,255,255,.24);background:rgba(23,23,23,.82);-webkit-backdrop-filter:blur(12px) saturate(150%);backdrop-filter:blur(12px) saturate(150%);box-shadow:0 10px 30px rgba(0,0,0,.28),0 0 0 3px rgba(180,31,31,.09)}
        .cl-composer textarea{position:relative;z-index:2;display:block;box-sizing:border-box;flex:1 1 auto;pointer-events:auto;touch-action:auto;-webkit-user-select:text;user-select:text;align-self:center;min-width:0;width:100%;height:42px;min-height:42px;max-height:150px;margin:0;padding:8px 2px;resize:none;overflow-x:hidden;overflow-y:hidden;border:0;outline:0;background:transparent;color:var(--text);font:14px/1.5 "DM Sans",system-ui,sans-serif;cursor:text;transition:height .12s ease}
        .cl-composer textarea::placeholder{color:rgba(255,255,255,.3)}
        @media(max-width:767px){.cl-composer textarea{font-size:16px}}
        .cl-composer-tools{display:flex;align-items:center;justify-content:space-between;gap:4px;flex:0 0 auto;min-width:max-content}
        .cl-tools-left,.cl-tools-right{display:flex;align-items:center;gap:4px}
        .cl-attachment-wrap{position:relative;display:flex;align-items:center}
        .cl-hidden-file{display:none}
        .cl-attachment-menu{position:absolute;left:0;bottom:calc(100% + 12px);z-index:150;width:190px;padding:6px;border:1px solid rgba(255,255,255,.12);border-radius:14px;background:rgba(35,35,35,.97);box-shadow:0 14px 40px rgba(0,0,0,.4);-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);display:flex;flex-direction:column;gap:2px}
        .cl-attachment-menu button{display:flex;align-items:center;gap:11px;width:100%;min-height:42px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:rgba(255,255,255,.88);font-size:13px;text-align:left;cursor:pointer}
        .cl-attachment-menu button:hover{background:rgba(255,255,255,.08);color:#fff}
        .cl-attachment-menu svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
        .cl-tool{height:28px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:rgba(255,255,255,.45);font-size:12px}
        .cl-tool:hover{background:rgba(255,255,255,.06);color:rgba(255,255,255,.85)}
        .cl-tool{height:28px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:rgba(255,255,255,.45);font-size:12px}
        .cl-tool:hover{background:rgba(255,255,255,.06);color:rgba(255,255,255,.85)}
        .cl-plus-button{box-sizing:border-box;width:42px;height:42px;min-width:42px;min-height:42px;max-width:42px;max-height:42px;flex:0 0 42px;padding:0;display:grid;place-items:center;border:1px solid rgba(255,255,255,.13);border-radius:50%;background:rgba(32,32,32,.22);-webkit-backdrop-filter:blur(28px) saturate(165%);backdrop-filter:blur(28px) saturate(165%);box-shadow:0 3px 12px rgba(0,0,0,.12);color:rgba(255,255,255,.94);font-size:24px;line-height:1;transition:background .2s,border-color .2s,transform .2s}.cl-plus-button:hover{background:rgba(75,75,75,.34);border-color:rgba(255,255,255,.22);color:#fff}.cl-plus-button:active{transform:scale(.94)}
        .cl-voice-button{box-sizing:border-box;width:42px;height:42px;min-width:42px;min-height:42px;max-width:42px;max-height:42px;flex:0 0 42px;padding:0;display:grid;place-items:center;border:0;border-radius:0;background:transparent;box-shadow:none;color:rgba(255,255,255,.94);font-size:24px;line-height:1;transition:color .2s,transform .2s}.cl-voice-button:hover{background:transparent;border-color:transparent;color:#fff}.cl-voice-button:active{transform:scale(.94)}
        .cl-voice-button svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.cl-workspace-button img{width:22px;height:22px;display:block;object-fit:contain}
        .cl-send.is-live-entry{position:relative;display:grid;place-items:center;padding:0;line-height:0}.cl-send.is-live-entry svg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:40px;height:40px;display:block;fill:none;stroke:none;flex:none}
        
        .cl-call-screen{position:fixed;inset:0;z-index:120;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top) + 20px) 20px calc(env(safe-area-inset-bottom) + 22px);background:#000;color:#fff}
        .cl-call-top{width:100%;display:flex;align-items:center;justify-content:space-between}
        .cl-call-logo-animation{width:min(62vw,260px);height:min(62vw,260px);object-fit:contain;display:block}
        .cl-call-top .cl-call-control{width:44px;height:44px;background:#1c1c1e;border:1px solid #2c2c2e;color:#fff}
        .cl-call-top .cl-call-control svg{width:19px;height:19px}
        .cl-call-dock{width:min(100%,760px);display:flex;align-items:center;gap:10px}.cl-call-dock .cl-composer-wrap{width:auto;flex:1;min-width:0;padding:0}.cl-call-dock .cl-composer{min-height:58px}.cl-call-dock .cl-composer textarea{font-size:14px}.cl-call-dock .cl-send{width:42px;height:42px;min-width:42px;display:grid;place-items:center;padding:0;background:transparent;color:#fff}.cl-call-dock .cl-send.is-live-entry{background:transparent}.cl-call-dock .cl-send svg{width:40px;height:40px;display:block}.cl-call-dock .cl-send:not(.is-live-entry) svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.cl-call-settings{width:44px;height:44px;border:1px solid #2c2c2e;border-radius:50%;background:#1c1c1e;color:#fff;display:grid;place-items:center}.cl-call-settings svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
        .cl-call-stage{display:flex;align-items:center;justify-content:center;flex:1;width:100%;min-height:0}
        .cl-call-orb{position:relative;width:min(48vw,200px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff3f0 0%,#fdb9a8 27%,#f88369 57%,#c84c49 78%,#642d35 100%);filter:drop-shadow(0 0 38px rgba(248,131,105,.28));animation:cl-orb-breathe 3.4s ease-in-out infinite;overflow:hidden}
        .cl-call-orb:before,.cl-call-orb:after{content:"";position:absolute;inset:-18%;border-radius:45%;background:radial-gradient(ellipse at 35% 35%,rgba(255,243,240,.82),rgba(253,185,168,.38) 35%,rgba(248,131,105,0) 68%);filter:blur(13px);animation:cl-orb-swirl 7s linear infinite}
        .cl-call-orb:after{background:radial-gradient(ellipse at 65% 60%,rgba(255,243,240,.55),rgba(248,131,105,.25) 38%,transparent 70%);animation-duration:9s;animation-direction:reverse}
        .cl-call-orb.is-active{animation-duration:1.35s;filter:drop-shadow(0 0 54px rgba(248,131,105,.48))}
        .cl-call-caption{display:none}
        .cl-call-controls{width:100%;display:flex;align-items:center;justify-content:center;gap:10px}
        .cl-call-control{width:48px;height:48px;flex:none;border-radius:50%;border:1px solid #2c2c2e;background:#1c1c1e;color:#fff;display:grid;place-items:center}
        .cl-call-control svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
        .cl-call-control.is-end{background:#fff;border-color:#fff;color:#000}
        .cl-call-control.is-primary{width:48px;height:48px;background:#1c1c1e;color:#fff}
        .cl-call-control.is-muted{background:#38383a}
        .cl-call-input-pill{height:48px;min-width:0;flex:1;max-width:440px;display:flex;align-items:center;gap:12px;padding:0 17px;border:1px solid #2c2c2e;border-radius:999px;background:#1c1c1e;color:#fff;text-align:left}
        .cl-call-input-pill span{color:#8e8e93;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .cl-call-input-pill svg{width:20px;height:20px;flex:none;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
        @keyframes cl-orb-breathe{0%,100%{transform:scale(.96)}50%{transform:scale(1.04)}}
        @keyframes cl-orb-swirl{0%{transform:rotate(0deg) scale(.94) translateX(-2%)}50%{transform:rotate(180deg) scale(1.08) translateX(2%)}100%{transform:rotate(360deg) scale(.94) translateX(-2%)}}
        
        .cl-voice-button.is-listening,.cl-voice-button.is-paused{color:rgba(255,255,255,.94);background:transparent;border-color:transparent;box-shadow:none;animation:none}
        .cl-voice-button.is-listening svg,.cl-voice-button.is-paused svg{stroke:currentColor}
        .cl-voice-status{display:flex;align-items:center;flex:1 1 auto;min-width:0;height:42px;padding:0 2px;overflow:hidden}
        .cl-voice-wave{width:100%;height:100%;display:flex;align-items:center;justify-content:stretch;gap:2px;overflow:hidden}
        .cl-voice-wave span{display:block;flex:1 1 0;width:0;min-width:2px;max-width:5px;height:2px;flex-shrink:0;border-radius:999px;background:#ed514b;opacity:.95;transition:height 45ms linear}
        .cl-composer.is-voice-active{gap:7px}
        .cl-composer.is-voice-active>.cl-composer-tools:first-child{display:flex;flex:0 0 auto}
        .cl-composer.is-voice-active>.cl-composer-tools:first-child .cl-tools-left{display:flex}
        .cl-composer.is-voice-active>textarea{display:none}
        .cl-composer.is-voice-active>.cl-voice-status{order:1}
        .cl-composer.is-voice-active>.cl-composer-tools:last-child{order:2}
        .cl-voice-cancel{width:36px;height:36px;display:grid;place-items:center;border:0;border-radius:50%;background:transparent;color:rgba(255,255,255,.72)}
        .cl-voice-cancel:hover{background:rgba(255,255,255,.10);color:#fff}
        .cl-voice-cancel svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
        .cl-voice-confirm{width:40px;height:40px;min-width:40px;display:grid;place-items:center}
        .cl-voice-confirm svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
        @keyframes cl-mic-pulse{0%,100%{box-shadow:0 0 0 0 rgba(230,65,65,.18)}50%{box-shadow:0 0 0 6px rgba(230,65,65,0)}}
        .cl-send{width:40px;height:40px;min-width:40px;border:0;border-radius:50%;background:var(--red);color:#fff;font-size:23px;line-height:1}
        .cl-send:hover{background:#8e1818}
        .cl-send:disabled{opacity:.4;cursor:not-allowed}
        .cl-disclaimer{margin:8px 0 0;text-align:center;color:rgba(255,255,255,.3);font-size:11px}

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

        @media(max-width:900px){.cl-sidebar{width:300px;flex-basis:300px}.cl-card-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:767px){
          .cl-app{padding:8px;gap:0;overflow-x:hidden;overflow-y:hidden}
          /* Mobile navigation is a flex-column push drawer, never an overlay. */
          .cl-sidebar{position:relative;top:auto;left:auto;bottom:auto;height:100%;min-width:0;width:0;flex:0 0 0;margin:0;padding:0;overflow:hidden;visibility:hidden;border:0;border-radius:0;box-shadow:none;transition:width .14s cubic-bezier(.2,.8,.2,1),flex-basis .14s cubic-bezier(.2,.8,.2,1),padding .14s ease,visibility 0s linear .14s}
          .cl-app.mobile-open .cl-sidebar{width:min(68vw,280px);flex-basis:min(68vw,280px);padding:12px 8px 14px;visibility:visible;border-right:1px solid rgba(255,255,255,.12);transition:width .14s cubic-bezier(.2,.8,.2,1),flex-basis .14s cubic-bezier(.2,.8,.2,1),padding .14s ease,visibility 0s}
          .cl-app.is-collapsed .cl-sidebar{width:0;flex-basis:0}
          .cl-app:not(.mobile-open) .cl-sidebar{width:0;flex-basis:0;padding:0;border:0}
          .cl-app.is-collapsed .cl-brand strong,.cl-app.is-collapsed .cl-new span:not(.cl-plus),.cl-app.is-collapsed .cl-nav a span:not(.cl-icon),.cl-app.is-collapsed .cl-side-action span:not(.cl-icon),.cl-app.is-collapsed .cl-side-label,.cl-app.is-collapsed .cl-recent,.cl-app.is-collapsed .cl-profile>div:not(.cl-avatar){display:initial}
          .cl-app.is-collapsed .cl-recent{display:flex}
          .cl-app.is-collapsed .cl-brand{justify-content:flex-start;padding:4px 8px 12px}
          .cl-app.is-collapsed .cl-new,.cl-app.is-collapsed .cl-nav a,.cl-app.is-collapsed .cl-side-action{justify-content:flex-start;padding:0 12px}
          .cl-app.is-collapsed .cl-profile{justify-content:flex-start}
          /* Mobile drawer uses the top-navbar toggle and backdrop as its only close controls. */
          .cl-collapse,.cl-brand-toggle{display:none!important}
          .cl-main{height:100%;min-height:0;width:100%;min-width:0;flex:0 0 100%;transition:transform .3s ease-in-out}
          .cl-mobile-toggle{display:grid;width:42px;height:42px;place-items:center;border:1px solid rgba(255,255,255,.14);border-radius:50%;transform:translateY(5px);background:rgba(42,42,42,.48);-webkit-backdrop-filter:blur(24px) saturate(155%);backdrop-filter:blur(24px) saturate(155%);color:rgba(255,255,255,.92);font-size:19px;box-shadow:0 4px 14px rgba(0,0,0,.18)}
          .cl-app.mobile-open .cl-topbar .cl-mobile-toggle{display:none!important}
          .cl-sidebar-mobile-toggle{display:none!important}
          .cl-app.mobile-open .cl-sidebar .cl-sidebar-mobile-toggle{display:grid!important;flex:none;margin-left:auto;transform:none;width:40px;height:40px}
          .cl-app.mobile-open .cl-sidebar .cl-brand{width:100%;min-height:48px;justify-content:flex-start;gap:10px;padding:4px 8px 12px;box-sizing:border-box}
          .cl-status{display:none}
          .cl-chat-action{width:40px;height:40px}
          .cl-connect{padding:8px 14px}
          .cl-workspace{padding:0 14px}
          .cl-conversation{padding-top:20px}
          .cl-empty h1{font-size:26px}
          .cl-suggestions{grid-template-columns:1fr;max-width:420px}
          .cl-composer-wrap{padding-bottom:10px}
          .cl-page{padding:22px 4px 40px}
          .cl-page h1{font-size:30px}
          .cl-card-grid{grid-template-columns:1fr;gap:9px;margin-top:24px}
          .cl-card{min-height:0;padding:16px}
          .cl-card h2{margin-top:13px}

        }

        /* Desktop and mobile use separate triggers but share one menu and state. */
        .cl-mobile-chat-actions{display:flex;align-items:center;gap:8px}
        .cl-desktop-chat-actions{display:none;align-items:center;gap:10px}
        .cl-desktop-share{width:42px!important;min-width:42px;padding:0!important;display:grid!important;place-items:center;border-radius:50%!important}
        .cl-desktop-share svg{width:20px!important;height:20px!important;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
        @media(min-width:768px){
          .cl-main.is-chat-view .cl-mobile-toggle{display:none!important}
          .cl-main.is-sidebar-page .cl-mobile-toggle{display:none!important}
          .cl-main.is-chat-view .cl-mobile-chat-actions{display:none!important}
          .cl-main.is-chat-view .cl-desktop-chat-actions{display:flex!important}
          .cl-main.is-chat-view .cl-chat-menu-wrap{display:flex!important;transform:none;gap:10px;padding:0}
        }

        /* Mobile menus retain their original anchor positions and compact popover sizing. */
        @media(max-width:767px){
          .cl-chat-menu{position:absolute!important;top:calc(100% + 8px)!important;right:0!important;left:auto!important;bottom:auto!important;width:284px!important;max-width:calc(100vw - 24px)!important;max-height:min(60dvh,440px);overflow-y:auto;padding:8px!important;border:1px solid rgba(255,255,255,.16)!important;border-radius:16px!important;background:rgba(23,23,23,.97)!important;box-shadow:0 12px 34px rgba(0,0,0,.42)!important;-webkit-backdrop-filter:blur(18px) saturate(145%)!important;backdrop-filter:blur(18px) saturate(145%)!important;animation:cl-liquid-in .16s ease-out}
          .cl-attachment-menu{position:absolute!important;left:0!important;right:auto!important;top:auto!important;bottom:calc(100% + 8px)!important;width:190px!important;max-width:calc(100vw - 32px)!important;max-height:min(55dvh,360px);overflow-y:auto;padding:6px!important;border:1px solid rgba(255,255,255,.16)!important;border-radius:14px!important;background:rgba(35,35,35,.97)!important;box-shadow:0 12px 34px rgba(0,0,0,.42)!important;-webkit-backdrop-filter:blur(18px) saturate(145%)!important;backdrop-filter:blur(18px) saturate(145%)!important}
          .cl-chat-menu button{min-height:42px;padding:10px 11px;font-size:13px;gap:10px}
          .cl-attachment-menu button{min-height:42px;padding:0 10px;font-size:13px;gap:11px}
        }
        /* Chat screen: header, full-width scroll area, and composer footer are separate flex rows. */
        .cl-main.is-chat-view{position:relative;display:flex;flex-direction:column;gap:0;width:100%;height:100dvh;min-height:0;overflow:hidden}
        .cl-main.is-chat-view>.cl-topbar{position:relative;inset:auto;z-index:90;width:100%;height:54px;min-height:54px;flex:0 0 54px;padding:0 4px;background:transparent}
        .cl-main.is-chat-view>.cl-workspace{position:relative;inset:auto;display:block;flex:1 1 0;width:100%;min-width:0;min-height:0;height:auto;margin:0;padding:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:transparent}
        .cl-main.is-chat-view .cl-conversation{position:relative;display:flex;flex-direction:column;width:min(100%,768px);min-width:0;min-height:100%;height:auto;max-height:none;margin:0 auto;padding:14px 20px 28px;box-sizing:border-box;overflow:visible;pointer-events:auto}
        .cl-main.is-chat-view>.cl-composer-wrap{position:relative;inset:auto;z-index:8;transform:none;width:100%;max-width:none;flex:0 0 auto;margin:0;padding:0;pointer-events:auto}.cl-main.is-chat-view .cl-composer-inner{width:min(100%,680px);margin:0 auto;padding:8px 0 18px;box-sizing:border-box;pointer-events:auto}
        .cl-main.is-chat-view .cl-composer,.cl-main.is-chat-view .cl-disclaimer{pointer-events:auto}
        .cl-main.is-chat-view .cl-composer{background:rgba(48,48,48,.94);-webkit-backdrop-filter:blur(28px) saturate(150%);backdrop-filter:blur(28px) saturate(150%)}
        .cl-main.is-chat-view .cl-composer:focus-within{background:rgba(58,58,58,.97);-webkit-backdrop-filter:blur(30px) saturate(155%);backdrop-filter:blur(30px) saturate(155%)}
        .cl-main.is-chat-view .cl-scroll-bottom{position:absolute;bottom:14px}
        .cl-main.is-chat-view .cl-notice{width:min(100%,680px);margin:0 auto 2px}
        .cl-main.is-chat-view .cl-mobile-toggle{background:rgba(32,32,32,.22);border-color:rgba(255,255,255,.13);-webkit-backdrop-filter:blur(28px) saturate(165%);backdrop-filter:blur(28px) saturate(165%);box-shadow:0 3px 12px rgba(0,0,0,.12)}
        /* Transparent chat chrome: let the conversation scroll underneath the controls. */
        .cl-main.is-chat-view{position:relative;isolation:isolate}
        .cl-main.is-chat-view>.cl-topbar{position:absolute;z-index:20;top:0;left:0;right:0;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
        .cl-main.is-chat-view>.cl-workspace{position:absolute;z-index:1;inset:0;width:100%;height:100%;padding:0;margin:0;overflow-x:hidden;overflow-y:auto;background:transparent}
        .cl-main.is-chat-view .cl-conversation{padding-top:68px;padding-bottom:120px}
        .cl-main.is-chat-view>.cl-composer-wrap{position:absolute;z-index:20;left:0;right:0;bottom:0;width:100%;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
        .cl-main.is-chat-view .cl-composer-inner{padding:8px 0 18px;background:transparent!important}
        /* Keep the outer chat footer and navbar clear, but retain the composer pill and liquid icon buttons. */
        .cl-main.is-chat-view .cl-composer{background:rgba(48,48,48,.94)!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:0 8px 28px rgba(0,0,0,.2)!important;-webkit-backdrop-filter:blur(28px) saturate(150%)!important;backdrop-filter:blur(28px) saturate(150%)!important}
        .cl-main.is-chat-view .cl-composer:focus-within{background:rgba(58,58,58,.97)!important;border-color:rgba(255,255,255,.24)!important;box-shadow:0 10px 30px rgba(0,0,0,.28),0 0 0 3px rgba(180,31,31,.09)!important}
        .cl-main.is-chat-view .cl-chat-menu-wrap .cl-chat-action{background:rgba(32,32,32,.22)!important;border:1px solid rgba(255,255,255,.13)!important;box-shadow:0 3px 12px rgba(0,0,0,.12)!important;-webkit-backdrop-filter:blur(28px) saturate(165%)!important;backdrop-filter:blur(28px) saturate(165%)!important}
        .cl-main.is-chat-view .cl-mobile-toggle{background:rgba(32,32,32,.22)!important;border:1px solid rgba(255,255,255,.13)!important;box-shadow:0 3px 12px rgba(0,0,0,.12)!important;-webkit-backdrop-filter:blur(28px) saturate(165%)!important;backdrop-filter:blur(28px) saturate(165%)!important}
        /* Keep the jump-to-latest control fixed above the composer, not centered in the scroll area. */
        .cl-main.is-chat-view .cl-scroll-bottom{position:fixed!important;left:50%!important;bottom:calc(96px + env(safe-area-inset-bottom))!important;z-index:35!important;transform:translateX(-50%)!important;opacity:1;pointer-events:auto}
        @media(max-width:767px){.cl-main.is-chat-view .cl-scroll-bottom{bottom:calc(88px + env(safe-area-inset-bottom))!important}}
        @media(max-width:767px){.cl-main.is-chat-view .cl-conversation{padding:68px 20px 128px}.cl-main.is-chat-view .cl-composer-inner{padding:8px 14px max(18px,env(safe-area-inset-bottom))}}

        @media(max-width:767px){
          .cl-main.is-chat-view>.cl-topbar{height:54px;min-height:54px;flex-basis:54px}
          .cl-main.is-chat-view .cl-conversation{padding:12px 20px 24px}
          .cl-main.is-chat-view .cl-composer-inner{padding:8px 14px 10px}
          .cl-main.is-chat-view .cl-notice{width:calc(100% - 28px)}
        }

        /* Chat uses a viewport-height flex layout; the footer owns the safe area and cannot cover messages. */
        .cl-app{overflow:hidden;background:#000000}
        .cl-main.is-chat-view{height:100%;min-height:0;background:transparent}
        .cl-main.is-chat-view>.cl-topbar{position:relative!important;inset:auto!important;top:auto;left:auto;right:auto;flex:0 0 54px;height:54px;min-height:54px}
        .cl-main.is-chat-view>.cl-workspace{position:relative!important;inset:auto!important;flex:1 1 0;min-height:0;height:auto;overflow-x:hidden;overflow-y:auto}
        .cl-main.is-chat-view .cl-conversation{padding-top:14px;padding-bottom:28px}
        .cl-main.is-chat-view>.cl-composer-wrap{position:relative!important;inset:auto!important;left:auto;right:auto;bottom:auto;z-index:20;flex:0 0 auto;width:100%;margin:0;padding:0 0 env(safe-area-inset-bottom);background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
        .cl-main.is-chat-view .cl-composer-inner{padding:8px 0 12px;background:transparent!important}
        @media(max-width:767px){
          .cl-main.is-chat-view .cl-conversation{padding:14px 20px 28px}
          .cl-main.is-chat-view .cl-composer-inner{padding:8px 14px 10px}
        }
        /* Floating composer layout and glass surface */
        .cl-main.is-chat-view>.cl-composer-wrap{width:100%!important;max-width:none!important;margin:0!important;padding:0 0 max(24px,env(safe-area-inset-bottom))!important;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
        .cl-main.is-chat-view .cl-composer-inner{width:100%!important;max-width:672px!important;margin:0 auto!important;padding:0 16px!important;background:transparent!important}
        .cl-main.is-chat-view .cl-composer{width:100%!important;min-height:58px!important;padding:10px 16px!important;gap:10px!important;border:1px solid rgba(255,255,255,.10)!important;border-radius:28px!important;background:rgba(23,23,23,.75)!important;-webkit-backdrop-filter:blur(12px) saturate(150%)!important;backdrop-filter:blur(12px) saturate(150%)!important;box-shadow:0 8px 28px rgba(0,0,0,.24)!important}
        .cl-main.is-chat-view .cl-composer:focus-within{background:rgba(23,23,23,.82)!important;border-color:rgba(255,255,255,.18)!important;-webkit-backdrop-filter:blur(12px) saturate(150%)!important;backdrop-filter:blur(12px) saturate(150%)!important;box-shadow:0 10px 30px rgba(0,0,0,.28),0 0 0 3px rgba(180,31,31,.09)!important}
        .cl-main.is-chat-view .cl-composer-tools,.cl-main.is-chat-view .cl-tools-left,.cl-main.is-chat-view .cl-tools-right{align-items:center!important;gap:10px!important}
        .cl-main.is-chat-view .cl-tool,.cl-main.is-chat-view .cl-voice-button{min-width:36px;min-height:36px;display:grid;place-items:center}
        @media(min-width:640px){.cl-main.is-chat-view>.cl-composer-wrap{padding-bottom:max(32px,env(safe-area-inset-bottom))!important}}
        @media(max-width:767px){.cl-main.is-chat-view>.cl-composer-wrap{padding-bottom:max(24px,env(safe-area-inset-bottom))!important}.cl-main.is-chat-view .cl-composer-inner{padding:0 16px!important}}
        /* only the composer receives horizontal inset. */
.cl-main.is-chat-view>.cl-composer-wrap{position:relative!important;z-index:10!important;width:100%!important;max-width:none!important;margin:0!important;padding:0 0 max(24px,env(safe-area-inset-bottom))!important;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.cl-main.is-chat-view .cl-composer-inner{position:relative!important;z-index:10!important;width:100%!important;max-width:672px!important;margin:0 auto!important;padding:0 16px!important;background:transparent!important}
@media(min-width:640px){.cl-main.is-chat-view>.cl-composer-wrap{padding-bottom:max(32px,env(safe-area-inset-bottom))!important}}

.cl-main.is-chat-view>.cl-composer-wrap{position:relative!important;z-index:10!important;inset:auto!important;width:100%!important;max-width:none!important;margin:0!important;padding:0 0 max(1.5rem,env(safe-area-inset-bottom))!important;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.cl-main.is-chat-view .cl-composer-inner{position:relative!important;z-index:10!important;width:100%!important;max-width:672px!important;margin:0 auto!important;padding:0 16px!important;background:transparent!important;box-sizing:border-box!important}
.cl-main.is-chat-view .cl-composer{background:rgba(23,23,23,.75)!important;-webkit-backdrop-filter:blur(12px) saturate(150%)!important;backdrop-filter:blur(12px) saturate(150%)!important}
@media(min-width:640px){.cl-main.is-chat-view>.cl-composer-wrap{padding-bottom:2rem!important}}

        .cl-main.is-chat-view>.cl-composer-wrap{padding-bottom:max(28px,env(safe-area-inset-bottom))!important}
        @media(max-width:767px){.cl-main.is-chat-view>.cl-composer-wrap{padding-bottom:max(30px,env(safe-area-inset-bottom))!important}.cl-main.is-chat-view .cl-composer-inner{padding:0 16px!important}}
        /* Full-screen Gemini Live call and reactive red edge aura. */
        .cl-call-screen{position:fixed!important;inset:0!important;z-index:120!important;isolation:isolate;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top) + 22px) 22px calc(env(safe-area-inset-bottom) + 24px);background:#000!important;color:#fff}
        .cl-call-aura{position:absolute;inset:-22%;z-index:0;pointer-events:none;filter:blur(28px);opacity:.78;background:radial-gradient(ellipse 22% 58% at 0% 46%,rgba(185,28,28,.55) 0%,rgba(185,28,28,.18) 48%,transparent 82%),radial-gradient(ellipse 22% 58% at 100% 46%,rgba(220,38,38,.52) 0%,rgba(185,28,28,.16) 48%,transparent 82%),radial-gradient(ellipse 78% 26% at 50% 100%,rgba(220,38,38,.62) 0%,rgba(185,28,28,.28) 52%,transparent 88%);animation:cl-call-aura-dance 6s ease-in-out infinite alternate;will-change:transform,opacity}
        .cl-call-screen.is-listening .cl-call-aura{animation-duration:4.8s;opacity:.9}.cl-call-screen.is-speaking .cl-call-aura{animation-duration:2.2s;opacity:1;filter:blur(34px)}.cl-call-screen.is-muted .cl-call-aura{opacity:.5}
        @keyframes cl-call-aura-dance{0%{transform:translate3d(-1.5%,1%,0) scale(.98);opacity:.62}50%{transform:translate3d(1.5%,-1.4%,0) scale(1.06);opacity:1}100%{transform:translate3d(-.5%,-1%,0) scale(1.02);opacity:.78}}
        .cl-call-top{position:relative;z-index:1;width:min(100%,760px);display:flex;align-items:center;justify-content:center;min-height:54px}.cl-call-live-indicator{position:absolute;left:0;width:9px;height:9px;border-radius:50%;background:#dc2626;box-shadow:0 0 18px rgba(239,68,68,.9)}
        .cl-call-heading{display:flex;flex-direction:column;align-items:center;gap:5px}.cl-call-heading strong{font:600 17px/1.1 "DM Sans",sans-serif;letter-spacing:.01em}.cl-call-heading span{font-size:12px;color:rgba(255,255,255,.62)}.cl-call-model-label{position:absolute;right:0;font-size:9px;letter-spacing:.16em;color:rgba(255,255,255,.42)}
        .cl-call-stage{position:relative;z-index:1;display:flex;flex:1;flex-direction:column;align-items:center;justify-content:center;gap:clamp(22px,5vh,44px);width:min(100%,760px);min-height:0;padding:20px 0}
        .cl-call-particle-mark{position:relative;width:min(48vw,280px);min-width:190px;aspect-ratio:1;filter:drop-shadow(0 0 26px rgba(172,32,28,.28));transition:transform .16s ease-out;will-change:transform}.cl-call-particle-mark canvas{display:block;width:100%;height:100%}
        .cl-call-transcripts{width:100%;max-height:min(34vh,260px);overflow-y:auto;display:flex;flex-direction:column;gap:12px;padding:0 4px;mask-image:linear-gradient(to bottom,transparent 0%,#000 10%,#000 100%)}.cl-call-transcript{width:100%;text-align:center}.cl-call-transcript>span{display:block;margin-bottom:5px;color:rgba(255,255,255,.46);font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase}.cl-call-transcript p{margin:0;color:rgba(255,255,255,.82);font-size:14px;line-height:1.55;overflow-wrap:anywhere}.cl-call-transcript.assistant p{color:#fff}
        .cl-call-controls{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:16px;width:100%;padding-top:8px}.cl-call-control{width:54px;height:54px;flex:none;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(34,34,34,.82);color:#fff;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);transition:transform .18s,background .18s}.cl-call-control:active{transform:scale(.94)}.cl-call-control svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.cl-call-control.is-muted{background:rgba(85,85,85,.88)}.cl-call-control.is-end{width:60px;height:60px;background:#dc2626;border-color:#dc2626;color:#fff;box-shadow:0 6px 26px rgba(220,38,38,.32)}
        @media(max-width:767px){.cl-call-screen{padding-left:20px;padding-right:20px}.cl-call-stage{gap:24px}.cl-call-particle-mark{width:min(62vw,240px);min-width:160px}.cl-call-transcripts{max-height:32vh}.cl-call-controls{gap:18px;padding-bottom:4px}}
        .cl-call-screen{overflow:hidden;background:#000}
        .cl-call-stars-background{position:absolute;inset:0;z-index:0;pointer-events:none}
        .cl-call-stars-background canvas{display:block;width:100%;height:100%;pointer-events:none}
        .cl-call-stage{position:relative;z-index:1;flex:1;display:flex;align-items:center;justify-content:center;width:100%;min-height:0;padding:0;gap:0}
        .cl-call-controls{z-index:2;flex:none}
        .cl-call-particle-mark{width:min(54vw,300px);min-width:180px;aspect-ratio:1}
        @media(max-width:767px){.cl-call-particle-mark{width:min(66vw,270px);min-width:170px}}
        @media(prefers-reduced-motion:reduce){.cl-call-aura{animation:none!important}}
      `}

        </style>

      <style jsx global>{`
/* Device-driven warm cream light theme */
        @media (prefers-color-scheme: light) {
          .cl-app{
            color-scheme:light;
            --bg:#F5EFE4;--side:#F5EFE4;--panel:#FBF7EF;--line:rgba(74,52,31,.13);
            --text:#30271F;--red:#B41F1F;--red2:#A92A25;--blush:#8C3A32;
            background:#F5EFE4!important;color:#30271F!important;
          }
          .cl-sidebar{background:#F5EFE4!important;border-color:rgba(74,52,31,.13)!important}
          .cl-main,.cl-workspace,.cl-page,.cl-conversation{color:#30271F}
          .cl-brand strong,.cl-page h1,.cl-card h2{color:#30271F!important}
          .cl-collapse,.cl-brand-toggle,.cl-nav a,.cl-side-action,.cl-recent button,
          .cl-profile,.cl-profile b,.cl-account-chevron,.cl-page-intro,.cl-card p,
          .cl-card-tag,.cl-page-action,.cl-empty-title,.cl-empty p,.cl-message.assistant,
          .cl-message-actions button,.cl-thinking-status,.cl-thinking-status span,
          .cl-composer textarea,.cl-tool,.cl-voice-button,.cl-chat-action,
          .cl-topbar,.cl-topbar button,.cl-disclaimer,.cl-chat-menu button,
          .cl-user-prompt-menu button,.cl-account-menu button,.cl-attachment-menu button{
            color:#30271F!important;
          }
          .cl-profile small,.cl-side-label,.cl-page-intro,.cl-card p,.cl-card-tag,
          .cl-empty p,.cl-message-actions button,.cl-thinking-status,
          .cl-disclaimer,.cl-composer textarea::placeholder{color:rgba(48,39,31,.58)!important}
          .cl-new,.cl-nav a.active,.cl-nav a:hover,.cl-side-action:hover,.cl-recent button:hover,
          .cl-profile:hover,.cl-profile[aria-expanded="true"],.cl-account-menu button:hover,
          .cl-user-prompt-menu button:hover,.cl-chat-menu button:hover{
            background:rgba(74,52,31,.07)!important;color:#30271F!important;
          }
          .cl-new{background:#E4D8C6!important}
          .cl-app .cl-new .cl-plus{color:#000!important}
          .cl-account-menu,.cl-user-prompt-menu,.cl-chat-menu,.cl-attachment-menu{
            background:rgba(250,246,237,.98)!important;border-color:rgba(74,52,31,.15)!important;
            box-shadow:0 14px 38px rgba(67,47,27,.14)!important;
          }
          .cl-composer,.cl-main.is-chat-view .cl-composer,
          .cl-main.is-chat-view .cl-composer:focus-within{
            background:rgba(250,246,237,.96)!important;border-color:rgba(74,52,31,.18)!important;
            color:#30271F!important;box-shadow:0 8px 26px rgba(67,47,27,.10)!important;
          }
          .cl-composer textarea{color:#30271F!important}
          .cl-plus-button,.cl-voice-button,.cl-chat-action,.cl-mobile-toggle,
          .cl-main.is-chat-view .cl-chat-menu-wrap .cl-chat-action,
          .cl-main.is-chat-view .cl-mobile-toggle{
            background:rgba(237,228,213,.72)!important;border-color:rgba(74,52,31,.16)!important;
            color:#30271F!important;box-shadow:0 3px 12px rgba(67,47,27,.07)!important;
          }
          .cl-suggestions button,.cl-card,.cl-page-action{
            background:#FBF7EF!important;border-color:rgba(74,52,31,.13)!important;color:#30271F!important;
          }
          .cl-suggestions button:hover,.cl-card:hover{background:#F0E7D8!important;color:#30271F!important}
          .cl-message.user{color:#fff!important}
          .cl-inline-edit-textarea{color:#30271F!important;background:#FBF7EF!important}
          .cl-notice{color:#8C3A32!important}
          .cl-call-screen{color:#fff!important}
          .cl-code-block{color:#d6deeb!important}
          .cl-main.is-chat-view .cl-composer:focus-within{box-shadow:0 8px 26px rgba(67,47,27,.10),0 0 0 3px rgba(180,31,31,.08)!important}
          /* Apply the cream palette to the entire chat surface and composer, not only the app shell. */
          .cl-main.is-chat-view,
          .cl-main.is-chat-view .cl-conversation,
          .cl-main.is-chat-view .cl-chat-scroll,
          .cl-main.is-chat-view .cl-composer-wrap,
          .cl-main.is-chat-view .cl-composer-inner{
            background:#F5EFE4!important;
            background-image:none!important;
          }
          .cl-main.is-chat-view .cl-composer-wrap{
            border-color:transparent!important;
            box-shadow:none!important;
          }
          .cl-main.is-chat-view .cl-composer{
            background:#E4D8C6!important;
            border:1px solid rgba(74,52,31,.18)!important;
            color:#30271F!important;
            box-shadow:0 8px 26px rgba(67,47,27,.10)!important;
          }
          .cl-main.is-chat-view .cl-composer:focus-within{
            background:#E4D8C6!important;
          }
          .cl-main.is-chat-view .cl-composer textarea,
          .cl-main.is-chat-view .cl-composer textarea::placeholder{
            background:transparent!important;
            color:#30271F!important;
          }
          .cl-main.is-chat-view .cl-composer textarea::placeholder{
            color:rgba(48,39,31,.55)!important;
          }
          .cl-main.is-chat-view .cl-composer .cl-tool,
          .cl-main.is-chat-view .cl-composer .cl-voice-button{
            color:rgba(48,39,31,.68)!important;
          }
          .cl-main.is-chat-view .cl-composer .cl-tool:hover,
          .cl-main.is-chat-view .cl-composer .cl-voice-button:hover{
            background:rgba(74,52,31,.08)!important;color:#30271F!important;
          }
          .cl-main.is-chat-view .cl-composer .cl-send{
            background:#B41F1F!important;color:#fff!important;
          }
          .cl-main.is-chat-view .cl-suggestions{
            background:transparent!important;
          }
          .cl-main.is-chat-view .cl-suggestions button{
            background:#FBF7EF!important;border-color:rgba(74,52,31,.13)!important;color:#30271F!important;
          }
          /* Match the composer to the same translucent warm tint used by the three top icon buttons. */
          .cl-app .cl-main.is-chat-view .cl-composer,
          .cl-app .cl-main.is-chat-view .cl-composer:focus-within{
            background:rgba(237,228,213,.72)!important;
            background-image:none!important;
            -webkit-backdrop-filter:none!important;
            backdrop-filter:none!important;
            border-color:rgba(74,52,31,.18)!important;
            box-shadow:0 8px 26px rgba(67,47,27,.10)!important;
          }
          /* Keep the microphone icon bare: no square tint, border, or shadow behind it. */
          .cl-app .cl-main.is-chat-view .cl-composer .cl-voice-button,
          .cl-app .cl-main.is-chat-view .cl-composer .cl-voice-button:hover,
          .cl-app .cl-main.is-chat-view .cl-composer .cl-voice-button:focus-visible{
            background:transparent!important;
            background-color:transparent!important;
            border:0!important;
            box-shadow:none!important;
            outline-offset:2px;
          }
          .cl-app ::-webkit-scrollbar-thumb{background:rgba(74,52,31,.22)}
          .cl-app *{scrollbar-color:rgba(74,52,31,.22) transparent}
          /* Light-mode popup surfaces: override the dark defaults and mobile-specific rules. */
          .cl-app .cl-main.is-chat-view .cl-chat-menu,
          .cl-app .cl-chat-menu{
            background:#FBF7EF!important;
            background-color:#FBF7EF!important;
            background-image:none!important;
            border:1px solid rgba(74,52,31,.16)!important;
            box-shadow:0 14px 38px rgba(67,47,27,.16)!important;
            -webkit-backdrop-filter:none!important;
            backdrop-filter:none!important;
            color:#30271F!important;
          }
          .cl-app .cl-main.is-chat-view .cl-chat-menu:before,
          .cl-app .cl-chat-menu:before{content:none!important;display:none!important}
          .cl-app .cl-main.is-chat-view .cl-chat-menu button,
          .cl-app .cl-chat-menu button,
          .cl-app .cl-chat-menu button span{
            background:transparent!important;
            background-color:transparent!important;
            color:#30271F!important;
            box-shadow:none!important;
          }
          .cl-app .cl-main.is-chat-view .cl-chat-menu button:hover,
          .cl-app .cl-chat-menu button:hover{
            background:#E4D8C6!important;
            background-color:#E4D8C6!important;
            color:#30271F!important;
          }
          .cl-app .cl-chat-menu button svg{color:#30271F!important;stroke:currentColor!important}
          .cl-app .cl-chat-menu button.danger{color:#A92A25!important}
          .cl-app .cl-chat-menu .cl-menu-check{color:#547A3A!important}
          .cl-app .cl-main.is-chat-view .cl-attachment-menu,
          .cl-app .cl-attachment-menu{
            background:#FBF7EF!important;
            background-color:#FBF7EF!important;
            background-image:none!important;
            border:1px solid rgba(74,52,31,.16)!important;
            box-shadow:0 14px 38px rgba(67,47,27,.16)!important;
            -webkit-backdrop-filter:none!important;
            backdrop-filter:none!important;
            color:#30271F!important;
          }
          .cl-app .cl-main.is-chat-view .cl-attachment-menu button,
          .cl-app .cl-attachment-menu button,
          .cl-app .cl-attachment-menu button span{
            background:transparent!important;
            background-color:transparent!important;
            color:#30271F!important;
            box-shadow:none!important;
          }
          .cl-app .cl-main.is-chat-view .cl-attachment-menu button:hover,
          .cl-app .cl-attachment-menu button:hover{
            background:#E4D8C6!important;
            background-color:#E4D8C6!important;
            color:#30271F!important;
          }
          .cl-app .cl-attachment-menu button svg{color:#30271F!important;stroke:currentColor!important}
          /* Final light-mode pass for the remaining chat controls and cards. */
          .cl-app .cl-card,
          .cl-app .cl-suggestions button,
          .cl-app .cl-page-action{
            background:#FBF7EF!important;
            background-color:#FBF7EF!important;
            background-image:none!important;
            border-color:rgba(74,52,31,.16)!important;
            color:#30271F!important;
            box-shadow:0 3px 12px rgba(67,47,27,.06)!important;
          }
          .cl-app .cl-card h2,
          .cl-app .cl-card p,
          .cl-app .cl-card-tag{color:#30271F!important}
          .cl-app .cl-card p{color:rgba(48,39,31,.68)!important}
          .cl-app .cl-chat-menu-wrap .cl-chat-action,
          .cl-app .cl-chat-action{
            background:rgba(237,228,213,.88)!important;
            background-color:rgba(237,228,213,.88)!important;
            background-image:none!important;
            border:1px solid rgba(74,52,31,.18)!important;
            color:#30271F!important;
            box-shadow:0 3px 12px rgba(67,47,27,.08)!important;
            -webkit-backdrop-filter:none!important;
            backdrop-filter:none!important;
          }
          .cl-app .cl-chat-menu-wrap .cl-chat-action svg,
          .cl-app .cl-chat-action svg{color:#30271F!important;stroke:currentColor!important}
          .cl-app .cl-chat-menu-wrap .cl-chat-action:hover,
          .cl-app .cl-chat-action:hover{background:#E4D8C6!important;color:#30271F!important}
          .cl-app .cl-composer,
          .cl-app .cl-main.is-chat-view .cl-composer,
          .cl-app .cl-main.is-chat-view .cl-composer:focus-within{
            background:rgba(237,228,213,.88)!important;
            background-color:rgba(237,228,213,.88)!important;
            background-image:none!important;
            border:1px solid rgba(74,52,31,.18)!important;
            color:#30271F!important;
            box-shadow:0 8px 26px rgba(67,47,27,.10)!important;
            -webkit-backdrop-filter:none!important;
            backdrop-filter:none!important;
          }
          .cl-app .cl-main.is-chat-view .cl-composer textarea,
          .cl-app .cl-main.is-chat-view .cl-composer textarea::placeholder{color:#30271F!important}
          .cl-app .cl-composer .cl-plus-button{
            background:rgba(237,228,213,.88)!important;
            background-color:rgba(237,228,213,.88)!important;
            border:1px solid rgba(74,52,31,.18)!important;
            color:#30271F!important;
            box-shadow:0 3px 12px rgba(67,47,27,.08)!important;
          }
          /* Use one identical cream circle treatment for the plus and all chat-header icon buttons. */
          .cl-app .cl-main.is-chat-view .cl-composer .cl-plus-button,
          .cl-app .cl-main.is-chat-view .cl-chat-menu-wrap .cl-chat-action,
          .cl-app .cl-main.is-chat-view .cl-chat-action,
          .cl-app .cl-main.is-chat-view .cl-mobile-toggle{
            box-sizing:border-box!important;
            width:42px!important;height:42px!important;
            min-width:42px!important;min-height:42px!important;
            max-width:42px!important;max-height:42px!important;
            border:1px solid rgba(74,52,31,.18)!important;
            border-radius:50%!important;
            background:rgba(237,228,213,.88)!important;
            background-color:rgba(237,228,213,.88)!important;
            background-image:none!important;
            color:#30271F!important;
            box-shadow:0 3px 12px rgba(67,47,27,.08)!important;
            -webkit-backdrop-filter:none!important;
            backdrop-filter:none!important;
          }
          .cl-app .cl-main.is-chat-view .cl-composer .cl-plus-button:hover,
          .cl-app .cl-main.is-chat-view .cl-chat-menu-wrap .cl-chat-action:hover,
          .cl-app .cl-main.is-chat-view .cl-chat-action:hover,
          .cl-app .cl-main.is-chat-view .cl-mobile-toggle:hover{
            background:#E4D8C6!important;
            background-color:#E4D8C6!important;
            color:#30271F!important;
          }
          /* Keep the MY WORKSPACE disclosure chevron identical to the ALL chevron. */
          .cl-app .cl-sidebar .cl-recent-toggle{
            display:flex!important;align-items:center!important;justify-content:space-between!important;
          }
          .cl-app .cl-sidebar .cl-recent-toggle svg{
            width:14px!important;height:14px!important;flex:none!important;
            fill:none!important;stroke:currentColor!important;stroke-width:1.7!important;
            stroke-linecap:round!important;stroke-linejoin:round!important;
            transition:transform .16s ease!important;
          }
          .cl-app .cl-sidebar .cl-recent-toggle svg.is-open{transform:rotate(90deg)!important}
          .cl-app .cl-composer .cl-voice-button,
          .cl-app .cl-composer .cl-voice-button:hover{
            background:transparent!important;border:0!important;box-shadow:none!important;color:#30271F!important;
          }
        }

        @media(max-width:767px){
          .cl-app .cl-main.is-chat-view>.cl-topbar,
          .cl-app .cl-main.is-sidebar-page>.cl-topbar{
            box-sizing:border-box!important;
            padding-top:calc(env(safe-area-inset-top) + 10px)!important;
            height:calc(54px + env(safe-area-inset-top) + 10px)!important;
            min-height:calc(54px + env(safe-area-inset-top) + 10px)!important;
          }
          .cl-app .cl-empty-logo{width:108px!important;height:108px!important;animation:cl-star-float 7s ease-in-out infinite}
          .cl-app .cl-empty-suggestions{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;width:100%;max-width:560px;margin-top:20px}
          .cl-app .cl-empty-suggestions a{
            display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:0 14px;
            border:1px solid rgba(74,52,31,.18);border-radius:999px;background:rgba(255,255,255,.48);
            color:#514234;text-decoration:none;font-size:12px;font-weight:500;white-space:nowrap;
            box-shadow:inset 0 1px 0 rgba(255,255,255,.75);
          }
          .cl-app .cl-empty-suggestions a:active{background:#EDE3D4}
          .cl-app .cl-recent-empty{padding:4px 10px 10px;color:rgba(48,39,31,.48);font-size:12px}
        }
        @keyframes cl-star-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
        @media(prefers-reduced-motion:reduce){.cl-app .cl-empty-logo{animation:none!important}}
        /* Final mobile bottom-stack positioning. Keep this after all legacy composer rules. */
        @media(max-width:767px){
          html body .cl-app .cl-main.is-chat-view > footer.cl-composer-wrap{
            position:fixed!important;
            inset:auto 0 calc(78px + env(safe-area-inset-bottom)) 0!important;
            z-index:60!important;
            width:100vw!important;
            max-width:none!important;
            margin:0!important;
            padding:0!important;
            transform:none!important;
            flex:none!important;
            background:transparent!important;
          }
          html body .cl-app .cl-main.is-chat-view .cl-composer-inner{
            position:relative!important;
            width:100%!important;
            max-width:672px!important;
            margin:0 auto!important;
            padding:0 24px!important;
            box-sizing:border-box!important;
          }
        }

        /* Mobile workspace navigation mirrors the desktop sidebar, including Connected apps and Connected Models. */
        @media(max-width:767px){
          .cl-app .cl-main.is-chat-view .cl-conversation{padding-bottom:170px!important}
          .cl-app .cl-main.is-chat-view .cl-composer-inner{padding-bottom:calc(94px + env(safe-area-inset-bottom))!important}
          .cl-app .cl-main:not(.is-chat-view){padding-bottom:calc(82px + env(safe-area-inset-bottom))!important}
        }
        /* Mobile drawer: keep the app viewport-sized and translate the whole main canvas. */
        @media(max-width:767px){
          html body .cl-app{
            overflow:hidden!important;
            overscroll-behavior:none!important;
          }
          html body .cl-app .cl-sidebar{
            position:absolute!important;
            top:0!important;
            left:0!important;
            bottom:auto!important;
            height:100dvh!important;
            z-index:80!important;
            transition:width .3s ease,flex-basis .3s ease!important;
          }
          html body .cl-app.mobile-open .cl-sidebar{
            width:min(68vw,280px)!important;
            flex-basis:min(68vw,280px)!important;
          }
          html body .cl-app .cl-main{
            position:absolute!important;
            top:0!important;
            left:0!important;
            width:100vw!important;
            max-width:100vw!important;
            height:100dvh!important;
            min-width:100vw!important;
            flex:0 0 100vw!important;
            transform:translateX(0)!important;
            transition:transform .3s ease-in-out!important;
            overflow:hidden!important;
          }
          html body .cl-app.mobile-open .cl-main{
            transform:translateX(min(68vw,280px))!important;
          }
          html body .cl-app.mobile-open > .cl-mobile-dismiss{
            display:block!important;
          }
          html body .cl-app > .cl-mobile-dismiss{
            display:none;
            position:fixed!important;
            top:0!important;
            right:0!important;
            bottom:0!important;
            left:min(68vw,280px)!important;
            width:calc(100vw - min(68vw,280px))!important;
            height:100dvh!important;
            margin:0!important;
            padding:0!important;
            border:0!important;
            border-radius:0!important;
            background:transparent!important;
            z-index:70!important;
            cursor:pointer!important;
            touch-action:manipulation!important;
          }
          body:has(.cl-app.mobile-open){
            overflow-x:hidden!important;
          }
          body:has(.cl-app.mobile-open) nav[aria-label="Main navigation"]{
            left:0!important;
            right:auto!important;
            width:100%!important;
            transform:translateX(min(68vw,280px))!important;
            transition:transform .3s ease-in-out!important;
          }
          html body .cl-app .cl-main.is-chat-view > footer.cl-composer-wrap{
            transition:transform .3s ease-in-out!important;
          }

          /* Restore the original sidebar geometry without changing the canvas push. */
          html body .cl-app .cl-sidebar{
            box-sizing:border-box!important;
            min-width:0!important;
            flex-shrink:0!important;
            overflow-x:hidden!important;
            overflow-y:auto!important;
            padding:12px 12px 14px!important;
          }
          html body .cl-app.mobile-open .cl-sidebar{
            width:min(68vw,280px)!important;
            min-width:min(68vw,280px)!important;
            max-width:min(68vw,280px)!important;
            flex:0 0 min(68vw,280px)!important;
            padding:12px 12px 14px!important;
            gap:4px!important;
            visibility:visible!important;
          }
          html body .cl-app.mobile-open .cl-sidebar .cl-brand{
            display:flex!important;
            width:100%!important;
            min-width:0!important;
            min-height:48px!important;
            flex:none!important;
            align-items:center!important;
            justify-content:flex-start!important;
            gap:10px!important;
            padding:2px 8px 18px!important;
            box-sizing:border-box!important;
          }
          html body .cl-app.mobile-open .cl-sidebar .cl-brand strong{
            display:block!important;
            white-space:nowrap!important;
          }
          html body .cl-app.mobile-open .cl-sidebar .cl-new,
          html body .cl-app.mobile-open .cl-sidebar .cl-nav a,
          html body .cl-app.mobile-open .cl-sidebar .cl-side-action{
            width:100%!important;
            min-width:0!important;
            flex:none!important;
            justify-content:flex-start!important;
            padding:0 12px!important;
            white-space:nowrap!important;
          }
          html body .cl-app.mobile-open .cl-sidebar .cl-side-bottom{
            width:100%!important;
            flex:none!important;
            margin-top:auto!important;
          }
          html body .cl-app.mobile-open .cl-sidebar .cl-profile{
            width:100%!important;
            min-width:0!important;
            justify-content:flex-start!important;
            gap:10px!important;
          }
          html body .cl-app.mobile-open .cl-topbar{
            padding-left:12px!important;
            padding-right:12px!important;
          }
          html body .cl-app:not(.mobile-open) .cl-topbar{
            padding-left:4px!important;
            padding-right:4px!important;
          }
          html body .cl-app:not(.mobile-open) .cl-main .cl-mobile-toggle{
            margin-left:8px!important;
          }
        }
      `}</style>

      <aside className="cl-sidebar">
        <div className="cl-brand">
          {collapsed ? (
            <button type="button" className="cl-brand-toggle" onClick={() => setCollapsed(false)} aria-label="Expand sidebar" title="Expand sidebar">
              <img src="/clyrion-mark-red.svg" alt="" />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M9 4v16"/></svg>
            </button>
          ) : (
            <>
              <img src="/clyrion-mark-red.svg" alt="" />
              <strong>Clyrion</strong>
              {mobileOpen && <button type="button" className="cl-mobile-toggle cl-sidebar-mobile-toggle" onClick={(event) => { event.stopPropagation(); setMobileOpen(false); }} aria-label="Close sidebar" title="Close sidebar"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M9 4v16M13 8h4M13 12h4M13 16h4"/></svg></button>}
              <button type="button" className="cl-collapse" onClick={() => setCollapsed(true)} aria-label="Collapse sidebar" title="Collapse sidebar"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M9 4v16"/></svg></button>
            </>
          )}
        </div>
        <button type="button" className="cl-new" onClick={startNewChat} aria-label="New chat" title="New chat"><span className="cl-plus">＋</span><span>New chat</span></button>
        <button type="button" className="cl-side-label cl-recent-toggle" onClick={() => setWorkspaceNavOpen((open) => !open)} aria-expanded={workspaceNavOpen} aria-controls="cl-workspace-nav">
          <span>MY WORKSPACE</span>
          <svg viewBox="0 0 16 16" aria-hidden="true" className={workspaceNavOpen ? "is-open" : ""}><path d="m5.5 3.5 4.5 4.5-4.5 4.5" /></svg>
        </button>
        {workspaceNavOpen && <nav className="cl-nav" id="cl-workspace-nav" aria-label="Workspace navigation">
          {navigation.map((item) => {
  const isActive = section === item.id || (item.id === "workspace" && section === "chat");
  return (
    <Link key={item.id} href={item.href} className={isActive ? "active" : ""} aria-current={isActive ? "page" : undefined} aria-label={item.label} title={item.label} onClick={() => setMobileOpen(false)}>
      <NavIcon name={item.icon} /><span>{item.label}</span>
    </Link>
  );
})}
        </nav>}
        <button type="button" className="cl-side-label cl-recent-toggle" onClick={() => setRecentConversationsOpen((open) => !open)} aria-expanded={recentConversationsOpen} aria-controls="cl-recent-list">
          <span>ALL</span>
          <svg viewBox="0 0 16 16" aria-hidden="true" className={recentConversationsOpen ? "is-open" : ""}><path d="m5.5 3.5 4.5 4.5-4.5 4.5" /></svg>
        </button>
        {recentConversationsOpen && <div className="cl-recent" id="cl-recent-list">
          {!sessionId && messages.length === 0 && <div className="cl-recent-empty">No chats yet</div>}
          <button type="button" onClick={() => openDemoConversation(DEMO_CONVERSATIONS.gettingStarted)}>Getting started with Clyrion</button>
          <button type="button" onClick={() => openDemoConversation(DEMO_CONVERSATIONS.projectIdeas)}>New project ideas</button>
          <button type="button" onClick={() => openDemoConversation(DEMO_CONVERSATIONS.research)}>Research and analysis</button>
        </div>}
        <div className="cl-side-bottom">
          <div className="cl-account-wrap">
            {accountMenuOpen && (
              <div className="cl-account-menu" role="menu" aria-label="Account menu">
                <button type="button" role="menuitem" onClick={() => { setAccountMenuOpen(false); setAccountPage("settings"); setMobileOpen(false); }}>
                  <NavIcon name="settings" /><span>Settings</span>
                </button>
                <button type="button" role="menuitem" onClick={() => { setAccountMenuOpen(false); setAccountPage("help"); setMobileOpen(false); }}>
                  <NavIcon name="help" /><span>Help Center</span>
                </button>
                <button type="button" role="menuitem" onClick={() => { setAccountMenuOpen(false); setAccountPage("admin"); setMobileOpen(false); }}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 7v5c0 4.5-3.1 7.6-8 9-4.9-1.4-8-4.5-8-9V7l8-4Z"/><path d="m9 12 2 2 4-4"/></svg><span>Admin</span>
                </button>
              </div>
            )}
            <button type="button" className="cl-profile" aria-label="Open Personal Workspace" title="Personal Workspace" onClick={() => { setAccountMenuOpen(false); setMobileOpen(false); router.push("/my-account"); }}>
              <div className="cl-avatar">{accountUser?.photoURL ? <img src={accountUser.photoURL} alt="" referrerPolicy="no-referrer" /> : (accountUser?.displayName || accountUser?.email?.split("@")[0] || "C").split(/\\s+/).filter(Boolean).slice(0,2).map((part) => part[0]).join("").toUpperCase()}</div>
              <div><b>{accountUser?.displayName || accountUser?.email?.split("@")[0] || "Personal Workspace"}</b><small>{accountUser?.email || "Personal Workspace"}</small></div>
            </button>
            <button type="button" className="cl-account-menu-trigger" aria-label="More account options" aria-haspopup="menu" aria-expanded={accountMenuOpen} onClick={() => setAccountMenuOpen((open) => !open)}>
              <svg className="cl-account-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 4 4 4-4"/></svg>
            </button>
          </div>
        </div>
      </aside>
      {mobileOpen && (
        <button
          type="button"
          className="cl-mobile-dismiss"
          aria-label="Close sidebar"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <main className={`cl-main${isChatView ? " is-chat-view" : ""}${section === "models" || section === "agents" || section === "automation" || section === "design" || section === "team" ? " is-sidebar-page" : ""}`} onClick={(event) => { if (mobileOpen) setMobileOpen(false); if (!(event.target as HTMLElement).closest(".cl-attachment-wrap")) setAttachmentMenuOpen(false); }}>
        <header className="cl-topbar">
          <div className="cl-top-left">
            {!mobileOpen && <button type="button" className="cl-mobile-toggle" onClick={(event) => { event.stopPropagation(); setMobileOpen(true); setCollapsed(false); }} aria-label="Open sidebar" title="Open sidebar"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M9 4v16M13 8h4M13 12h4M13 16h4"/></svg></button>}
          </div>
          <div className="cl-top-right">
            {isChatView && (
              <div className="cl-chat-menu-wrap" ref={conversationMenuRef}>
                <div className="cl-mobile-chat-actions">
                  <button type="button" className="cl-chat-action" onClick={startNewChat} aria-label="New conversation" title="New conversation">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 20h4l11-11a2.1 2.1 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>
                  </button>
                  <button type="button" className="cl-chat-action" onClick={() => setConversationMenuOpen((open) => !open)} aria-label="Conversation options" title="More options" aria-expanded={conversationMenuOpen}>
                    <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>
                  </button>
                </div>
                <div className="cl-desktop-chat-actions">
                  <button type="button" className="cl-chat-action" onClick={() => setConversationMenuOpen((open) => !open)} aria-label="Conversation options" title="More options" aria-expanded={conversationMenuOpen}>
                    <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>
                  </button>
                  <button type="button" className="cl-chat-action cl-desktop-share" onClick={shareConversation} aria-label="Share conversation" title="Share">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m0 0L7.5 7.5M12 3l4.5 4.5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>
                  </button>
                </div>
                {conversationMenuOpen && (
                  <div className="cl-chat-menu" role="menu">
                    <button type="button" role="menuitem" className="cl-search-action" onClick={() => setConversationSearchOpen((open) => !open)}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.2 4.2"/></svg>Search in conversation</button>
                    {conversationSearchOpen && (
                      <div className="cl-search-panel">
                        <input aria-label="Search conversation" autoFocus value={conversationSearch} onChange={(event) => setConversationSearch(event.target.value)} placeholder="Find a message..." />
                        {conversationSearch.trim() && (
                          <div className="cl-search-results">
                            {searchInConversation(conversationSearch).length ? searchInConversation(conversationSearch).map(({ message, index }) => (
                              <button key={index} type="button" onClick={() => jumpToSearchResult(index)}><small>{message.role === "user" ? "You" : "Clyrion"}</small><span>{message.text.slice(0, 100)}</span></button>
                            )) : <p>No matching messages</p>}
                          </div>
                        )}
                      </div>
                    )}
                    <div className="cl-menu-separator" />
                    <button type="button" role="menuitem" onClick={shareConversation}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m0 0L7.5 7.5M12 3l4.5 4.5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>Share</button>
                    <button type="button" role="menuitem" onClick={() => { setIsPinned((value) => !value); setConversationMenuOpen(false); setNotice(isPinned ? "Conversation unpinned." : "Conversation pinned."); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 3 8 0-1 6 3 3v2H6v-2l3-3-1-6Z"/><path d="M12 14v7"/></svg>Pin conversation{isPinned && <span className="cl-menu-check">Pinned</span>}</button>
                    <button type="button" role="menuitem" onClick={() => { setConversationMenuOpen(false); setNotice("Add to workspace will be available when workspace collections are enabled."); }}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M12 8v8M8 12h8"/></svg>Add to workspace</button>
                    <button type="button" role="menuitem" onClick={archiveConversation}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v13H3zM2 4h20v3H2z"/><path d="M9 11h6"/></svg>Archive</button>
                    <div className="cl-menu-separator" />
                    <button type="button" role="menuitem" onClick={() => { setConversationMenuOpen(false); setNotice("Team sharing will be available when team workspaces are enabled."); }}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.3"/><path d="M3 20v-1.5A5.5 5.5 0 0 1 8.5 13h1A5.5 5.5 0 0 1 15 18.5V20zM15.5 14a4.5 4.5 0 0 1 5.5 4.4V20h-4"/></svg>Share with team</button>
                    <button type="button" role="menuitem" className="danger" onClick={deleteConversation}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 3h4l1 4H9l1-4ZM6 7l1 14h10l1-14"/><path d="M10 11v6m4-6v6"/></svg>Delete</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {isChatView ? (
          <>
          <section className="cl-workspace" ref={conversationRef} onScroll={handleConversationScroll} data-hydrated={isHydrated}>
            <div className="cl-conversation" data-hydrated={isHydrated}>
              {messages.length === 0 ? (
                <div className="cl-empty">
                  <img className="cl-empty-logo" src="/clyrion-mark-red.svg" alt="Clyrion" />
                  <h1 className="cl-empty-title">{greeting}</h1>
                  <nav className="cl-empty-suggestions" aria-label="Get started">
                  </nav>
                </div>
              ) : messages.map((message, index) => message.role === "assistant" ? <div key={message.id || index} data-message-index={index} className="cl-message assistant"><AssistantMessage text={message.text} /><AssistantActions text={message.text} /></div> : <div key={message.id || index} data-message-index={index} className={`cl-user-message-wrap${pressedUserMessageIndex === index ? " is-pressed" : ""}${openUserMessageMenu === index ? " is-menu-open" : ""}${editingMessageIndex === index ? " is-editing" : ""}`}>
                {editingMessageIndex === index ? <textarea className="cl-message user cl-inline-edit-textarea" aria-label="Edit your message" autoFocus rows={Math.max(1, editingDraft.split("\\n").length)} value={editingDraft} onChange={(event) => { setEditingDraft(event.target.value); const target = event.currentTarget; target.style.height = "auto"; target.style.height = `${target.scrollHeight}px`; }} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void saveEditedUserPrompt(); } if (event.key === "Escape") cancelEditUserPrompt(); }} /> : <div className="cl-message user" onPointerDown={(event) => { if (editingMessageIndex !== index && (event.pointerType !== "mouse" || event.button === 0)) startUserMessagePress(index); }} onPointerUp={endUserMessagePress} onPointerCancel={endUserMessagePress} onContextMenu={(event) => { event.preventDefault(); endUserMessagePress(); setPressedUserMessageIndex(index); setOpenUserMessageMenu(index); }}>{message.text}</div>}
                {openUserMessageMenu === index && editingMessageIndex !== index && <div className="cl-user-prompt-menu" role="menu" onPointerDown={(event) => event.stopPropagation()}><div className="cl-user-prompt-date">{message.createdAt ? new Date(message.createdAt).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "Date and time unavailable"}</div><button type="button" role="menuitem" onClick={() => copyUserPrompt(message.text)}>Copy</button><button type="button" role="menuitem" onClick={() => editUserPrompt(index)}>Edit</button><button type="button" role="menuitem" onClick={() => shareUserPrompt(message.text)}>Share</button><button type="button" role="menuitem" className="danger" onClick={() => deleteUserPrompt(index)}>Delete</button></div>}
              </div>)}
              {isSending && (
                <div className="cl-thinking-status" role="status" aria-live="polite">
                  {isSlowThinking ? <><img src="/clyrion-thinking-red.gif" alt="" /><span>Clyrion is thinking...</span></> : <span className="cl-thinking-dot" aria-label="Clyrion is preparing a response" />}
                </div>
              )}
            </div>
            {showScrollToBottom && messages.length > 0 && (
              <button className="cl-scroll-bottom" type="button" onClick={scrollConversationToBottom} aria-label="Scroll to latest message" title="Go to latest message">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M5.5 13.5 12 20l6.5-6.5" /></svg>
              </button>
            )}
          </section>
          <footer className="cl-composer-wrap">
            <div className="cl-composer-inner">
              {notice && <div className="cl-notice" role="status">{notice}</div>}
              <div className={`cl-composer${isListening ? " is-voice-active" : ""}`}>
                <div className="cl-composer-tools">
                  <div className="cl-tools-left">
                    <div className="cl-attachment-wrap">
                      <button type="button" className="cl-tool cl-plus-button" onClick={() => setAttachmentMenuOpen((open) => !open)} aria-label="Add attachment" title="Add" aria-expanded={attachmentMenuOpen}>＋</button>
                      {attachmentMenuOpen && <div className="cl-attachment-menu" role="menu" aria-label="Add to message">
                        <button type="button" role="menuitem" onClick={() => { setAttachmentMenuOpen(false); imageInputRef.current?.click(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></svg><span>Image</span></button>
                        <button type="button" role="menuitem" onClick={() => { setAttachmentMenuOpen(false); fileInputRef.current?.click(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg><span>Files</span></button>
                        <button type="button" role="menuitem" onClick={() => { setAttachmentMenuOpen(false); audioInputRef.current?.click(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg><span>Audio</span></button>
                        <button type="button" role="menuitem" onClick={() => { setAttachmentMenuOpen(false); cameraInputRef.current?.click(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></svg><span>Open camera</span></button>
                      </div>}
                    </div>
                    <input ref={imageInputRef} className="cl-hidden-file" type="file" accept="image/*" multiple onChange={(event) => { const files = Array.from(event.currentTarget.files ?? []); if (files.length) setNotice(`Selected ${files.map((file) => file.name).join(", ")}. Image upload to Clyrion AI is not connected yet.`); event.currentTarget.value = ""; }} />
                    <input ref={fileInputRef} className="cl-hidden-file" type="file" multiple onChange={(event) => { const files = Array.from(event.currentTarget.files ?? []); if (files.length) setNotice(`Selected ${files.map((file) => file.name).join(", ")}. File upload to Clyrion AI is not connected yet.`); event.currentTarget.value = ""; }} />
                    <input ref={audioInputRef} className="cl-hidden-file" type="file" accept="audio/*" multiple onChange={(event) => { const files = Array.from(event.currentTarget.files ?? []); if (files.length) setNotice(`Selected ${files.map((file) => file.name).join(", ")}. Audio upload to Clyrion AI is not connected yet.`); event.currentTarget.value = ""; }} />
                    <input ref={cameraInputRef} className="cl-hidden-file" type="file" accept="image/*" capture="environment" onChange={(event) => { const files = Array.from(event.currentTarget.files ?? []); if (files.length) setNotice(`Captured ${files[0].name}. Camera upload to Clyrion AI is not connected yet.`); event.currentTarget.value = ""; }} />
                  </div>
                </div>
                {isListening && <div className="cl-voice-status" role="status" aria-live="polite">
                  <span className="cl-voice-wave" aria-hidden="true">{voiceLevels.map((level, index) => <span key={index} style={{ height: `${level}px` }} />)}</span>
                </div>}
                <textarea ref={textareaRef} rows={1} value={draft} onChange={(event) => { const target = event.currentTarget; setDraft(event.target.value); resizeComposer(target); window.requestAnimationFrame(() => resizeComposer(target)); }} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder={isListening ? "" : "Message Clyrion..."} aria-label="Message Clyrion" />
                <div className="cl-composer-tools">
                  <div className="cl-tools-right">{isListening ? <><button type="button" className="cl-tool cl-voice-cancel" onClick={cancelVoiceDictation} aria-label="Cancel dictation" title="Cancel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><button type="button" className="cl-send cl-voice-confirm" onClick={confirmVoiceDictation} aria-label="Finish dictation" title="Finish dictation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg></button></> : <><button type="button" className="cl-voice-button" onClick={toggleVoiceInput} disabled={isSending} aria-label="Start voice dictation" title="Voice input"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-4 0h8"/></svg></button><button className={`cl-send${!draft.trim() && editingMessageIndex === null ? " is-live-entry" : ""}`} onClick={() => { if (editingMessageIndex !== null) { void saveEditedUserPrompt(); return; } if (draft.trim()) { void sendMessage(); return; } beginVoiceCall(); }} disabled={isSending || (editingMessageIndex !== null && !editingDraft.trim())} aria-label={editingMessageIndex !== null ? "Update prompt and regenerate response" : draft.trim() ? "Send message" : "Start live voice conversation"} title={editingMessageIndex !== null ? "Update prompt" : draft.trim() ? "Send message" : "Talk with Clyrion live"}>{isSending ? "…" : editingMessageIndex !== null || draft.trim() ? "↑" : <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="16" y="20" width="2.5" height="8" rx="1.25" fill="currentColor"/><rect x="20.5" y="15" width="2.5" height="18" rx="1.25" fill="currentColor"/><rect x="25" y="18" width="2.5" height="12" rx="1.25" fill="currentColor"/><rect x="29.5" y="20.5" width="2.5" height="7" rx="1.25" fill="currentColor"/></svg>}</button></>}</div>
                </div>
              </div>
            </div>
          </footer>
          </>

        ) : accountPage ? (
          <section className="cl-page">
            {accountPage === "settings" ? (
              <>
                <span className="cl-page-eyebrow">PERSONAL WORKSPACE</span>
                <h1>Settings</h1>
                <p className="cl-page-intro">Manage your Clyrion workspace preferences, model access and connected services.</p>
                <div className="cl-card-grid">
                  <article className="cl-card"><span className="cl-card-tag">ACCOUNT</span><h2>Profile</h2><p>Your workspace currently displays the account label “My account” and initials “AA”. Profile name, email and authentication details are not exposed by this app screen.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">AI CONFIGURATION</span><h2>Models and API access</h2><p>Manage model providers and API credentials from the Models area. Never place private API keys in chat messages or share them with other workspace members.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">INTEGRATIONS</span><h2>Connected apps</h2><p>Open Connected apps to review available integrations. Each external service must be explicitly authorized before Clyrion can access its data.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">CONVERSATIONS</span><h2>Chat history</h2><p>This browser currently stores the active conversation in local storage. Clearing site data may remove locally stored chat history.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">APPEARANCE</span><h2>Workspace appearance</h2><p>The current workspace uses Clyrion’s dark interface. Theme customization is not yet exposed as a saved preference.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">SECURITY</span><h2>Account security</h2><p>Provider credentials and connection permissions should be managed through their respective provider settings. No password or secret values are displayed here.</p></article>
                </div>
                <div className="cl-page-action">Some account settings depend on authentication and backend services that are not yet connected to this screen. No unsupported account values are shown.</div>
              </>
            ) : accountPage === "help" ? (
              <>
                <span className="cl-page-eyebrow">CLYRION SUPPORT</span>
                <h1>Help Center</h1>
                <p className="cl-page-intro">Guides for getting started, working with models and using your Clyrion workspace.</p>
                <div className="cl-card-grid">
                  <article className="cl-card"><span className="cl-card-tag">GETTING STARTED</span><h2>Start a conversation</h2><p>Open Cly chat, enter a prompt in the composer and send it. Use New chat to begin a separate conversation.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">AI MODELS</span><h2>Choose a model</h2><p>Visit Models to review supported providers and configure the model access available to your workspace.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">CONNECTED APPS</span><h2>Connect your tools</h2><p>Open Connected apps to explore integrations. Review requested permissions before authorizing an external account.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">AGENTS</span><h2>Work with agents</h2><p>Use Agents to explore purpose-built assistants for repeatable tasks. Define clear instructions, scope and expected outputs.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">CLY CODE</span><h2>Code workspace</h2><p>Open Cly Code for coding-focused work. Review generated changes before applying them to a project.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">TROUBLESHOOTING</span><h2>Connection issues</h2><p>If a provider connection fails, check its API access, key permissions and the server runtime logs. Do not paste secret keys into support messages.</p></article>
                </div>
                <div className="cl-page-action">For account-specific support, use the official Clyrion contact channel published on clyrion.ai. This page does not invent a support email or claim a ticket has been created.</div>
              </>
            ) : (
              <>
                <span className="cl-page-eyebrow">WORKSPACE CONTROL</span>
                <h1>Admin</h1>
                <p className="cl-page-intro">Workspace administration overview. This page only reports information available in the current application; live member, billing and usage records require connected backend services.</p>
                <div className="cl-card-grid">
                  <article className="cl-card"><span className="cl-card-tag">WORKSPACE</span><h2>Workspace overview</h2><p>Current workspace: Personal workspace. The app does not expose a separate organization ID or verified workspace creation date here.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">ACCESS CONTROL</span><h2>Members and roles</h2><p>Team navigation is available for collaboration. Live member lists, invitations and role changes are not yet wired to an administration backend.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">INTEGRATIONS</span><h2>Service connections</h2><p>Connected apps and model providers are managed in their respective workspace sections. This screen does not expose provider secrets.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">SYSTEM</span><h2>Application status</h2><p>The Clyrion workspace interface is loaded. Deployment health, API uptime and background job status are not available from this client screen.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">BILLING</span><h2>Plans and usage</h2><p>No live subscription, invoice, token-usage or payment data is connected to this admin view.</p></article>
                  <article className="cl-card"><span className="cl-card-tag">AUDIT</span><h2>Activity and audit log</h2><p>Administrative actions and a server-side audit trail are not currently exposed here.</p></article>
                </div>
                <div className="cl-page-action">Admin controls that could affect users, billing or security are intentionally not simulated. They should be enabled only after role-based authorization and server-side data are implemented.</div>
              </>
            )}
            <button type="button" className="cl-page-action" onClick={() => setAccountPage(null)}>Back to workspace</button>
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
      {isVoiceCall && <div className={`cl-call-screen is-${callStatus}`} role="dialog" aria-modal="true" aria-label="Clyrion live voice conversation">
        <div className="cl-call-stars-background" aria-hidden="true"><ParticleMark starsOnly count={1} className="cl-call-stars-canvas" /></div>
        <button type="button" className="cl-call-settings-button" onClick={() => setCallSettingsOpen((open) => !open)} aria-label="Call settings" aria-expanded={callSettingsOpen} title="Call settings">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2 13.4 5l2.3-.1 1.1 2 2.1 1-.2 2.3 1.3 1.8-1.3 1.8.2 2.3-2.1 1-1.1 2-2.3-.1-1.4 1.8-1.4-1.8-2.3.1-1.1-2-2.1-1 .2-2.3L4 12l1.3-1.8-.2-2.3 2.1-1 1.1-2 2.3.1L12 3.2Z"/><circle cx="12" cy="12" r="3.1"/><path d="m19.1 4.9 1.4-1.4M4.9 19.1l-1.4 1.4" /></svg>
        </button>
        {callSettingsOpen && <div className="cl-call-settings-popover" role="dialog" aria-label="Call settings">
          <span>CALL SETTINGS</span>
          <button type="button" onClick={toggleCallMute}><span>Microphone</span><strong>{isCallMuted ? "Muted" : "On"}</strong></button>
          <button type="button" onClick={toggleCallSpeaker}><span>Speaker</span><strong>{isSpeakerEnabled ? "On" : "Off"}</strong></button>
        </div>}
        <div className="cl-call-stage">
          <div className="cl-call-particle-mark" style={{ transform: `scale(${1 + callAudioLevel * 0.12})` }} aria-hidden="true"><ParticleMark count={12000} stars={false} color="#AC201C" /></div>
        </div>
        <div className="cl-call-dock">
          <div className="cl-composer cl-call-composer">
            <div className="cl-attachment-wrap">
              <button type="button" className="cl-tool cl-plus-button" onClick={() => setAttachmentMenuOpen((open) => !open)} aria-label="Add attachment" title="Add" aria-expanded={attachmentMenuOpen}>＋</button>
              {attachmentMenuOpen && <div className="cl-attachment-menu" role="menu" aria-label="Add to call message">
                <button type="button" role="menuitem" onClick={() => { setAttachmentMenuOpen(false); imageInputRef.current?.click(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/></svg><span>Image</span></button>
                <button type="button" role="menuitem" onClick={() => { setAttachmentMenuOpen(false); fileInputRef.current?.click(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg><span>Files</span></button>
                <button type="button" role="menuitem" onClick={() => { setAttachmentMenuOpen(false); audioInputRef.current?.click(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg><span>Audio</span></button>
                <button type="button" role="menuitem" onClick={() => { setAttachmentMenuOpen(false); cameraInputRef.current?.click(); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/></svg><span>Open camera</span></button>
              </div>}
            </div>
            <textarea ref={callTextareaRef} rows={1} value={callDraft} onChange={(event) => { const target = event.currentTarget; setCallDraft(target.value); target.style.height = "1px"; target.style.height = `${Math.max(42, Math.min(target.scrollHeight, 150))}px`; target.style.overflowY = target.scrollHeight > 150 ? "auto" : "hidden"; }} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendCallText(); } }} placeholder="Message Clyrion..." aria-label="Message Clyrion during live call" />
          </div>
          <div className="cl-call-actions">
            <button type="button" className={`cl-call-control is-microphone${isCallMuted ? " is-muted" : ""}`} onClick={toggleCallMute} aria-label={isCallMuted ? "Unmute microphone" : "Mute microphone"} title={isCallMuted ? "Unmute microphone" : "Mute microphone"}><svg viewBox="0 0 24 24" aria-hidden="true">{isCallMuted ? <><path d="M9 9v3a3 3 0 0 0 5.1 2.1M15 9V6a3 3 0 0 0-5.7-1.3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-4 0h8M3 3l18 18"/></> : <><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-4 0h8"/></>}</svg></button>
            <button className="cl-call-control is-end" type="button" onClick={endVoiceCall} aria-label="End voice conversation" title="End call"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
          </div>
        </div>
      </div>}
    </div>
  );
}