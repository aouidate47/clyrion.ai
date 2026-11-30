"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Check, CircleAlert, Files, GitBranch, House, Monitor, MoreHorizontal, RotateCw, Search, Settings, Smartphone, Tablet, Terminal, X } from "lucide-react";

/* ───────── Types & starter project ───────── */
type ProjectFile = { name: string; language: "html" | "css" | "javascript"; content: string };
type Edit = { file: string; text: string; before?: string };
type Proposal = { title: string; edits: Edit[] };
type Msg = { id: number; role: "user" | "agent"; text: string; steps?: string[]; proposal?: Proposal; state?: "open" | "applied" | "discarded" };
type Diag = { file: string; line: number; level: "error" | "warn"; msg: string };

const starterFiles: ProjectFile[] = [
  { name: "index.html", language: "html", content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>My first website</title>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <main class="hero">
    <span class="eyebrow">Made with Cly code</span>
    <h1>Ideas become<br /><span>experiences.</span></h1>
    <p>A clean starting point for your next website.</p>
    <a class="button" href="#about">Explore the project <span>↗</span></a>
  </main>
  <script src="script.js"></script>
</body>
</html>` },
  { name: "style.css", language: "css", content: `:root {
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  color: #f5f5f5;
  background: #181818;
}

* { box-sizing: border-box; }

body {
  min-height: 100vh;
  margin: 0;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at 75% 20%, #292929 0, transparent 34%),
    #181818;
}

.hero {
  width: min(900px, 100%);
  padding: 72px 9%;
}

.eyebrow {
  color: #b8b8b8;
  font-size: 13px;
}

h1 {
  margin: 24px 0 18px;
  font-size: clamp(48px, 8vw, 92px);
  line-height: .98;
  letter-spacing: -.07em;
}

h1 span { color: #b8b8b8; }
p { color: #a7a7a7; font-size: 17px; }

.button {
  display: inline-flex;
  gap: 24px;
  margin-top: 28px;
  padding: 14px 18px;
  border-radius: 8px;
  color: white;
  background: #555555;
  text-decoration: none;
}` },
  { name: "script.js", language: "javascript", content: `const button = document.querySelector(".button");

button?.addEventListener("click", () => {
  console.log("Your next idea starts here.");
});` },
];

/* ───────── Syntax highlighting (per language, so CSS #colors aren't comments) ───────── */
const GRAMMAR: Record<string, RegExp> = {
  html: /(<!--[\s\S]*?-->)|("[^"]*"|'[^']*')|(<\/?[A-Za-z][\w-]*|\/?>)/g,
  css: /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|(#[0-9a-fA-F]{3,8}\b|(?<![\w.-])-?\d*\.?\d+(?:px|rem|em|vh|vw|%|s|ms)?\b)|([\w-]+(?=\s*:))|([{}:;,])/g,
  javascript: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|(\b(?:const|let|var|function|return|if|else|for|while|async|await|import|from|export|default|class|new|this|throw|try|catch|true|false|null|undefined)\b)|([{}()[\];,.<>:=+\-*/?!&|])/g,
};
const KINDS: Record<string, string[]> = { html: ["c", "s", "t"], css: ["c", "s", "n", "p", "x"], javascript: ["c", "s", "n", "k", "x"] };

function highlight(src: string, lang: string) {
  const re = GRAMMAR[lang];
  if (!re) return src;
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of src.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) out.push(src.slice(last, i));
    out.push(<span key={i} className={`tk-${KINDS[lang][m.slice(1).findIndex(Boolean)]}`}>{m[0]}</span>);
    last = i + m[0].length;
  }
  out.push(src.slice(last));
  return out;
}

/* ───────── Real (lightweight) diagnostics ───────── */
function diagnose(f: ProjectFile): Diag[] {
  const d: Diag[] = [];
  const lines = f.content.split("\n");
  if (f.language !== "html") {
    const open = (f.content.match(/{/g) ?? []).length, close = (f.content.match(/}/g) ?? []).length;
    if (open !== close) d.push({ file: f.name, line: lines.length, level: "error", msg: `Unbalanced braces: ${open} “{” and ${close} “}”` });
  }
  lines.forEach((l, i) => {
    if (f.language === "html" && /<img\b(?![^>]*\balt=)/i.test(l)) d.push({ file: f.name, line: i + 1, level: "warn", msg: "Image is missing an alt attribute" });
    if (/TODO/.test(l)) d.push({ file: f.name, line: i + 1, level: "warn", msg: "TODO left in code" });
  });
  return d;
}

/* ───────── Agent ─────────
   Demo planner. Replace the body with a call to your model route, e.g.
   const res = await fetch("/api/agent", { method: "POST", body: JSON.stringify({ prompt, files }) });
   and return the same shape: { text, steps, proposal? }                                          */
async function planChange(prompt: string, files: ProjectFile[]): Promise<{ text: string; steps: string[]; proposal?: Proposal }> {
  await new Promise((r) => setTimeout(r, 900));
  const p = prompt.toLowerCase();
  if (/responsive|mobile|hero/.test(p))
    return {
      text: "The hero is fixed-width on small screens. I added a phone breakpoint that tightens the padding, scales the headline and makes the button full width.",
      steps: ["Read style.css", "Checked .hero and h1 sizing"],
      proposal: { title: "Make the hero responsive", edits: [{ file: "style.css", text: `@media (max-width: 600px) {\n  .hero { padding: 48px 7%; }\n  h1 { font-size: 44px; }\n  .button { width: 100%; justify-content: space-between; }\n}` }] },
    };
  if (/feature|section|card/.test(p))
    return {
      text: "I added a three-card features section under the hero, plus the grid styles it needs.",
      steps: ["Read index.html and style.css", "Planned markup and styles"],
      proposal: {
        title: "Add a features section",
        edits: [
          { file: "index.html", before: "  </main>", text: `    <section class="features" id="about">\n      <article><h3>Fast to start</h3><p>Edit a file and the preview updates.</p></article>\n      <article><h3>Plain files</h3><p>HTML, CSS and JavaScript. Nothing hidden.</p></article>\n      <article><h3>Ask the agent</h3><p>Describe a change and review it first.</p></article>\n    </section>\n` },
          { file: "style.css", text: `.features { display: grid; gap: 14px; margin-top: 56px; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }\n.features article { padding: 18px; border: 1px solid #ffffff14; border-radius: 10px; background: #ffffff06; }\n.features h3 { margin: 0 0 6px; font-size: 15px; }\n.features p { margin: 0; font-size: 14px; }` },
        ],
      },
    };
  if (/review|explain|improve/.test(p))
    return { text: `This project has ${files.length} files (${files.map((f) => `${f.name}: ${f.content.split("\n").length} lines`).join(", ")}). A good next step is making the hero responsive or adding a features section.`, steps: ["Read all project files"] };
  return { text: "No model is connected to this workspace yet, so I can only run the built-in examples: “make the hero responsive” and “add a features section”.", steps: [] };
}

const SUGGESTIONS = ["Make the hero responsive", "Add a features section", "Review this project"];
const DEVICES = { desktop: "100%", tablet: "768px", phone: "390px" } as const;

export default function CodeWorkspace() {
  const [files, setFiles] = useState(starterFiles);
  const [saved, setSaved] = useState<Record<string, string>>(() => Object.fromEntries(starterFiles.map((f) => [f.name, f.content])));
  const [active, setActive] = useState("index.html");
  const [open, setOpen] = useState(["index.html", "style.css"]);
  const [folders, setFolders] = useState<string[]>(["assets"]);
  const [explorerMenu, setExplorerMenu] = useState(false);
  const [draggingFiles, setDraggingFiles] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editorFontSize, setEditorFontSize] = useState("12px");
  const [sessionId, setSessionId] = useState("");
  const [agentStatus, setAgentStatus] = useState("checking");
  const [projectLoaded, setProjectLoaded] = useState(false);
  const explorerRef = useRef<HTMLElement>(null);
  const filePickerRef = useRef<HTMLInputElement>(null);
  const folderPickerRef = useRef<HTMLInputElement>(null);
  const [panel, setPanel] = useState<"files" | "search" | "git">("files");
  const [query, setQuery] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [showBottom, setShowBottom] = useState(true);
  const [showAgent, setShowAgent] = useState(true);
  const [bottomTab, setBottomTab] = useState<"terminal" | "problems">("terminal");
  const [device, setDevice] = useState<keyof typeof DEVICES>("desktop");
  const [previewKey, setPreviewKey] = useState(0);
  const [cursor, setCursor] = useState({ ln: 1, col: 1 });
  const [palette, setPalette] = useState(false);
  const [paletteQ, setPaletteQ] = useState("");
  const [term, setTerm] = useState<string[]>(["Simulated shell. Type help to see commands."]);
  const [termIn, setTermIn] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);

  const seq = useRef(0);
  const layerRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);

  const file = files.find((f) => f.name === active) ?? files[0];
  const dirty = (name: string) => files.find((f) => f.name === name)?.content !== saved[name];
  const changed = files.filter((f) => f.content !== saved[f.name]);
  const diags = useMemo(() => files.flatMap(diagnose), [files]);
  const errors = diags.filter((d) => d.level === "error").length;

  const previewDoc = useMemo(() => {
    const get = (n: string) => files.find((f) => f.name === n)?.content ?? "";
    return get("index.html")
      .replace(/<link[^>]*href=["']style\.css["'][^>]*>/i, () => `<style>${get("style.css")}</style>`)
      .replace(/<script[^>]*src=["']script\.js["'][^>]*><\/script>/i, () => `<script>${get("script.js").replace(/<\/script/gi, "<\\/script")}</script>`);
  }, [files]);

  const hits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return files.flatMap((f) => [
      ...(f.name.toLowerCase().includes(q) ? [{ file: f.name, line: 1, text: `File name: ${f.name}` }] : []),
      ...f.content.split("\\n").flatMap((text, i) => (text.toLowerCase().includes(q) ? [{ file: f.name, line: i + 1, text: text.trim() }] : [])),
    ]).slice(0, 40);
  }, [files, query]);

  const update = (value: string) => setFiles((p) => p.map((f) => (f.name === active ? { ...f, content: value } : f)));
  const openFile = (name: string) => { setActive(name); setOpen((p) => (p.includes(name) ? p : [...p, name])); };
  const closeTab = (name: string) => { const rest = open.filter((n) => n !== name); setOpen(rest); if (active === name) setActive(rest[rest.length - 1] ?? files[0].name); };
  const save = () => setSaved((s) => ({ ...s, [file.name]: file.content }));
  const runPreview = () => { setPreviewKey((k) => k + 1); setShowPreview(true); };

  const languageFor = (name: string): ProjectFile["language"] => {
    const ext = name.split(".").pop()?.toLowerCase();
    return ext === "html" || ext === "htm" ? "html" : ext === "css" ? "css" : "javascript";
  };
  const addFile = () => {
    const requested = window.prompt("New file name", "new-file.js");
    if (!requested?.trim()) return;
    const name = requested.trim().split("/").filter(Boolean).join("/");
    if (!name) return;
    if (files.some((f) => f.name === name)) { window.alert("A file with that name already exists."); return; }
    const language = languageFor(name);
    setFiles((p) => [...p, { name, language, content: "" }]);
    setSaved((s) => ({ ...s, [name]: "" }));
    const parts = name.split("/");
    const parentFolders = parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join("/"));
    setFolders((prev) => [...new Set([...prev, ...parentFolders])]);
    openFile(name);
  };
  const addFolder = () => {
    const name = window.prompt("New folder name", "new-folder");
    if (!name?.trim()) return;
    const clean = name.trim();
    if (!clean || folders.includes(clean)) return;
    const parts = clean.split("/");
    const nested = parts.map((_, i) => parts.slice(0, i + 1).join("/"));
    setFolders((p) => [...new Set([...p, ...nested])]);
  };
  const importFiles = async (list: FileList | File[] | null) => {
    if (!list || !list.length) return;
    const incoming = await Promise.all(Array.from(list).map(async (f) => ({
      name: (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name,
      language: languageFor(f.name),
      content: await f.text(),
    })));
    const existing = new Set(files.map((f) => f.name));
    const unique = incoming.filter((f) => !existing.has(f.name));
    if (!unique.length) return;
    setFiles((prev) => [...prev, ...unique]);
    setSaved((prev) => ({ ...prev, ...Object.fromEntries(unique.map((f) => [f.name, f.content])) }));
    setActive(unique[0].name);
    setOpen((prev) => [...prev, ...unique.filter((f) => !prev.includes(f.name)).map((f) => f.name)]);
    const importedFolders = incoming.flatMap((f) => {
      const parts = f.name.split("/");
      return parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join("/"));
    });
    setFolders((prev) => [...new Set([...prev, ...importedFolders])]);
  };
  const readDroppedItems = async (items: DataTransferItemList): Promise<File[]> => {
    const output: File[] = [];
    const readEntry = async (entry: FileSystemEntry, parent = ""): Promise<void> => {
      if (entry.isFile) {
        const file = await new Promise<File>((resolve, reject) => (entry as FileSystemFileEntry).file(resolve, reject));
        Object.defineProperty(file, "webkitRelativePath", { value: `${parent}${entry.name}` });
        output.push(file);
      } else if (entry.isDirectory) {
        const reader = (entry as FileSystemDirectoryEntry).createReader();
        const children = await new Promise<FileSystemEntry[]>((resolve, reject) => {
          const all: FileSystemEntry[] = [];
          const read = () => reader.readEntries((batch) => { if (!batch.length) resolve(all); else { all.push(...batch); read(); } }, reject);
          read();
        });
        for (const child of children) await readEntry(child, `${parent}${entry.name}/`);
      }
    };
    for (const item of Array.from(items)) {
      const entry = (item as DataTransferItem & { webkitGetAsEntry?: () => FileSystemEntry | null }).webkitGetAsEntry?.();
      if (entry) await readEntry(entry);
      else { const file = item.getAsFile(); if (file) output.push(file); }
    }
    return output;
  };
  const handleExplorerDrop = async (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    setDraggingFiles(false);
    const dropped = await readDroppedItems(event.dataTransfer.items);
    if (dropped.length) await importFiles(dropped);
  };

  const runCommand = (raw: string) => {
    const [cmd, ...args] = raw.trim().split(/\s+/);
    let out: string[] = [];
    if (!cmd) return;
    if (cmd === "clear") return setTerm([]);
    if (cmd === "help") out = ["help · ls · cat <file> · run · clear"];
    else if (cmd === "ls") out = [files.map((f) => f.name).join("   ")];
    else if (cmd === "cat") out = files.find((f) => f.name === args[0])?.content.split("\n") ?? [`cat: ${args[0] ?? ""}: no such file`];
    else if (cmd === "run") { runPreview(); out = ["Preview reloaded."]; }
    else out = [`${cmd}: command not found. Type help.`];
    setTerm((t) => [...t, `$ ${raw}`, ...out]);
  };

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    setMsgs((m) => [...m, { id: ++seq.current, role: "user", text: t }]);
    setPrompt("");
    setBusy(true);
    try {
      const projectContext = files.map((f) => `--- ${f.name} ---\n${f.content}`).join("\n\n").slice(0, 5200);
      const message = `You are the Clyrion coding agent inside Cly Code. Help the user build and debug their website. Be precise, use the project files as context, and provide complete code snippets and exact file names when suggesting changes. You cannot directly change files in this workspace; explain edits for the user to apply.\n\nPROJECT FILES:\n${projectContext}\n\nUSER REQUEST:\n${t}`.slice(0, 7900);
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, sessionId: sessionId || "cly-code-session" }) });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "The Clyrion agent could not respond.");
      setMsgs((m) => [...m, { id: ++seq.current, role: "agent", text: data.reply }]);
    } catch (error) {
      setMsgs((m) => [...m, { id: ++seq.current, role: "agent", text: error instanceof Error ? error.message : "Could not connect to the Clyrion agent." }]);
    } finally {
      setBusy(false);
    }
  };

  const setState = (id: number, state: Msg["state"]) => setMsgs((m) => m.map((x) => (x.id === id ? { ...x, state } : x)));
  const applyProposal = (msg: Msg) => {
    const edits = msg.proposal?.edits ?? [];
    setFiles((prev) => prev.map((f) => {
      let c = f.content;
      for (const e of edits.filter((x) => x.file === f.name)) c = e.before && c.includes(e.before) ? c.replace(e.before, () => e.text + e.before) : c.replace(/\s*$/, "\n\n") + e.text + "\n";
      return c === f.content ? f : { ...f, content: c };
    }));
    if (edits[0]) openFile(edits[0].file);
    setState(msg.id, "applied");
  };

  useEffect(() => {
    fetch("/api/chat").then((response) => response.json()).then((data) => setAgentStatus(data.configured ? "connected" : "not configured")).catch(() => setAgentStatus("offline"));
  }, []);
  useEffect(() => {
    setSessionId(`cly-code-${crypto.randomUUID()}`);
    try {
      const raw = localStorage.getItem("cly-code-project-v1");
      if (raw) {
        const project = JSON.parse(raw) as { files?: ProjectFile[]; saved?: Record<string, string>; folders?: string[]; open?: string[]; active?: string };
        if (Array.isArray(project.files) && project.files.length) {
          setFiles(project.files);
          setSaved(project.saved && typeof project.saved === "object" ? project.saved : Object.fromEntries(project.files.map((f) => [f.name, f.content])));
          setFolders(Array.isArray(project.folders) ? project.folders : []);
          const names = project.files.map((f) => f.name);
          setOpen(Array.isArray(project.open) ? project.open.filter((n) => names.includes(n)) : [names[0]]);
          setActive(project.active && names.includes(project.active) ? project.active : names[0]);
        }
      }
    } catch {
      // Keep the starter project if saved browser data cannot be read.
    } finally {
      setProjectLoaded(true);
    }
  }, []);
  useEffect(() => {
    if (!projectLoaded) return;
    try {
      localStorage.setItem("cly-code-project-v1", JSON.stringify({ files, saved, folders, open, active }));
    } catch {
      setTerm((items) => [...items, "Warning: browser storage is full; recent edits may not persist after closing this tab."]);
    }
  }, [files, saved, folders, open, active, projectLoaded]);
  useEffect(() => {
    const closeExplorerMenu = (event: PointerEvent) => {
      if (explorerRef.current && !explorerRef.current.contains(event.target as Node)) setExplorerMenu(false);
    };
    document.addEventListener("pointerdown", closeExplorerMenu);
    return () => document.removeEventListener("pointerdown", closeExplorerMenu);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((v) => !v); setPaletteQ(""); }
      if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); save(); }
      if (e.key === "Escape") setPalette(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => { termRef.current?.scrollTo({ top: 1e6 }); }, [term, showBottom, bottomTab]);
  useEffect(() => { threadRef.current?.scrollTo({ top: 1e6, behavior: "smooth" }); }, [msgs, busy]);

  const commands = [
    ...files.map((f) => ({ label: `Open ${f.name}`, run: () => openFile(f.name) })),
    { label: "Save file", run: save },
    { label: "New file", run: addFile },
    { label: "Run preview", run: runPreview },
    { label: "Toggle preview", run: () => setShowPreview((v) => !v) },
    { label: "Toggle terminal", run: () => setShowBottom((v) => !v) },
    { label: "Toggle agent", run: () => setShowAgent((v) => !v) },
  ].filter((c) => c.label.toLowerCase().includes(paletteQ.toLowerCase()));

  const lineCount = file.content.split("\n").length;

  return (
    <div className="cc">
      <header className="cc-top">
        <div className="cc-top-l">
          <Link href="/workspace" className="cc-logo" title="Back to Clyrion workspace"><img src="/clyrion-mark-red.svg" alt="Clyrion" /></Link>
          <span className="cc-proj">Cly code</span>
          <span className="cc-branch"><GitBranch size={13} />main{changed.length > 0 && "*"}</span>
        </div>
        <button className="cc-cmd" onClick={() => { setPalette(true); setPaletteQ(""); }}><Search size={14} />Search files or run a command<span className="cc-pipe" aria-hidden="true">|</span></button>
        <div className="cc-top-r">
          <button className={showPreview ? "on" : ""} onClick={() => setShowPreview((v) => !v)}><Monitor size={15} />Preview</button>
          <button className={showBottom ? "on" : ""} onClick={() => setShowBottom((v) => !v)}><Terminal size={15} />Terminal</button>
          <button className={showAgent ? "on" : ""} onClick={() => setShowAgent((v) => !v)}><svg viewBox="0 0 48 48" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="16" width="30" height="23" rx="8" fill="currentColor" fillOpacity=".25" /><path d="M24 16v-5" /><circle cx="24" cy="8" r="2.6" fill="currentColor" /><rect x="3.5" y="24" width="5.5" height="8" rx="2.2" /><rect x="39" y="24" width="5.5" height="8" rx="2.2" /><circle cx="18" cy="26" r="2.2" fill="currentColor" /><circle cx="30" cy="26" r="2.2" fill="currentColor" /><path d="M19 32.5q5 3 10 0" /></svg>Agent</button>
          
        </div>
      </header>

      <div className="cc-body">
        <nav className="cc-act" aria-label="Activity bar">
          {([["files", Files, "Explorer"], ["search", Search, "Search"], ["git", GitBranch, "Source control"]] as const).map(([id, Icon, label]) => (
            <button key={id} className={panel === id ? "sel" : ""} onClick={() => setPanel(id)} title={label} aria-label={label}>
              <Icon size={19} strokeWidth={1.6} />{id === "git" && changed.length > 0 && <b>{changed.length}</b>}
            </button>
          ))}
          <div className="cc-act-end"><Link href="/workspace" title="Clyrion workspace"><House size={19} strokeWidth={1.6} /></Link><button title="Settings" aria-label="Settings" onClick={() => setSettingsOpen(true)}><Settings size={19} strokeWidth={1.6} /></button></div>
        </nav>

        <aside ref={explorerRef} className={`cc-side${draggingFiles ? " cc-dragging" : ""}`} onDragEnter={(e) => { e.preventDefault(); setDraggingFiles(true); }} onDragOver={(e) => e.preventDefault()} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDraggingFiles(false); }} onDrop={handleExplorerDrop}>
          {panel === "files" && <>
            <div className="cc-side-h"><span>Explorer</span><button onClick={() => setExplorerMenu((v) => !v)} title="Explorer actions" aria-label="Explorer actions"><MoreHorizontal size={19} /></button></div>
            {explorerMenu && <div className="cc-explorer-menu" role="menu">
              <button role="menuitem" onClick={() => { setExplorerMenu(false); addFile(); }}>New file</button>
              <button role="menuitem" onClick={() => { setExplorerMenu(false); addFolder(); }}>New folder</button>
              <button role="menuitem" onClick={() => { setExplorerMenu(false); filePickerRef.current?.click(); }}>Open file</button>
              <button role="menuitem" onClick={() => { setExplorerMenu(false); folderPickerRef.current?.click(); }}>Open folder</button>
            </div>}
            <input ref={filePickerRef} type="file" multiple hidden onChange={(e) => { void importFiles(e.target.files); e.target.value = ""; }} />
            <input ref={folderPickerRef} type="file" multiple hidden {...({ webkitdirectory: "", directory: "" } as React.InputHTMLAttributes<HTMLInputElement>)} onChange={(e) => { void importFiles(e.target.files); e.target.value = ""; }} />
            <div className="cc-folder">my-website</div>
            {folders.map((folder) => <div className="cc-folder cc-folder-item" key={folder}><span>▸</span>{folder}</div>)}
            {files.map((f) => (
              <button key={f.name} className={`cc-file${active === f.name ? " act" : ""}`} onClick={() => openFile(f.name)}>
                <i className={`ic ${f.language}`}>{f.language === "html" ? "</>" : f.language === "css" ? "#" : "JS"}</i>{f.name}{dirty(f.name) && <em>M</em>}
              </button>
            ))}
          </>}
          {panel === "search" && <>
            <div className="cc-side-h"><span>Search</span></div>
            <label className="cc-sfield"><Search size={14} /><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search in project" /></label>
            {query.trim() && !hits.length && <p className="cc-note">No results for “{query}”.</p>}
            {hits.map((h, i) => <button key={i} className="cc-hit" onClick={() => openFile(h.file)}><span>{h.file}:{h.line}</span><code>{h.text}</code></button>)}
          </>}
          {panel === "git" && <>
            <div className="cc-side-h"><span>Source control</span></div>
            {changed.length ? changed.map((f) => <button key={f.name} className="cc-file" onClick={() => openFile(f.name)}><i className={`ic ${f.language}`}>{f.language === "html" ? "</>" : f.language === "css" ? "#" : "JS"}</i>{f.name}<em>M</em></button>) : <p className="cc-note">No unsaved changes.</p>}
            <p className="cc-note">Commits become available once a repository is connected. Changes shown here are unsaved edits.</p>
          </>}
        </aside>

        <section className="cc-ed">
          <div className="cc-tabs">
            {open.map((n) => (
              <button key={n} className={active === n ? "act" : ""} onClick={() => setActive(n)}>
                <i className={`ic ${files.find((f) => f.name === n)?.language ?? "javascript"}`}>{n.endsWith(".html") ? "</>" : n.endsWith(".css") ? "#" : "JS"}</i>{n}<span onClick={(e) => { e.stopPropagation(); closeTab(n); }} aria-label={`Close ${n}`}>{dirty(n) ? <u /> : <X size={13} />}</span>
              </button>
            ))}
          </div>
          <div className="cc-crumb"><span>my-website / {file.name}</span><span>{dirty(file.name) ? "Unsaved · Ctrl S to save" : "Saved"}</span></div>
          <div className="cc-code" style={{ "--cc-editor-font-size": editorFontSize } as React.CSSProperties}>
            <div className="cc-gutter" ref={gutterRef} aria-hidden="true">{Array.from({ length: lineCount }, (_, i) => <span key={i} className={cursor.ln === i + 1 ? "cur" : ""}>{i + 1}</span>)}</div>
            <pre className="cc-layer" ref={layerRef} aria-hidden="true">{highlight(file.content, file.language)}{"\n"}</pre>
            <textarea
              className="cc-input" wrap="off" spellCheck={false} aria-label={`Edit ${file.name}`} value={file.content}
              onChange={(e) => update(e.target.value)}
              onSelect={(e) => { const t = e.currentTarget, b = t.value.slice(0, t.selectionStart).split("\n"); setCursor({ ln: b.length, col: b[b.length - 1].length + 1 }); }}
              onKeyDown={(e) => { if (e.key === "Tab") { e.preventDefault(); const t = e.currentTarget, s = t.selectionStart; update(t.value.slice(0, s) + "  " + t.value.slice(t.selectionEnd)); requestAnimationFrame(() => t.setSelectionRange(s + 2, s + 2)); } }}
              onScroll={(e) => { const t = e.currentTarget; if (layerRef.current) { layerRef.current.scrollTop = t.scrollTop; layerRef.current.scrollLeft = t.scrollLeft; } if (gutterRef.current) gutterRef.current.scrollTop = t.scrollTop; }}
            />
          </div>

          {showBottom && (
            <section className="cc-bottom">
              <div className="cc-btabs">
                <button className={bottomTab === "terminal" ? "act" : ""} onClick={() => setBottomTab("terminal")}>Terminal</button>
                <button className={bottomTab === "problems" ? "act" : ""} onClick={() => setBottomTab("problems")}>Problems{diags.length > 0 && <b className={errors ? "err" : ""}>{diags.length}</b>}</button>
                <button className="x" onClick={() => setShowBottom(false)} aria-label="Close panel"><X size={15} /></button>
              </div>
              {bottomTab === "terminal" ? (
                <div className="cc-term" ref={termRef} onClick={(e) => (e.currentTarget.querySelector("input") as HTMLInputElement | null)?.focus()}>
                  {term.map((l, i) => <div key={i} className={l.startsWith("$") ? "cmd" : /not found|error/i.test(l) ? "error" : /reloaded|no problems/i.test(l) ? "ok" : ""}>{l || "\u00a0"}</div>)}
                  <form onSubmit={(e) => { e.preventDefault(); runCommand(termIn); setTermIn(""); }}><span>$</span><input value={termIn} onChange={(e) => setTermIn(e.target.value)} spellCheck={false} aria-label="Terminal input" /></form>
                </div>
              ) : (
                <div className="cc-term">
                  {diags.length ? diags.map((d, i) => <button key={i} className="cc-diag" onClick={() => openFile(d.file)}><CircleAlert size={14} className={d.level} />{d.msg}<span>{d.file}:{d.line}</span></button>) : <div className="ok"><Check size={14} /> No problems found.</div>}
                </div>
              )}
            </section>
          )}
        </section>

        {showPreview && (
          <section className="cc-pv">
            <div className="cc-pv-bar">
              <span className="dot" />
              <span className="url">Local preview</span>
              {([["desktop", Monitor], ["tablet", Tablet], ["phone", Smartphone]] as const).map(([k, Icon]) => <button key={k} className={device === k ? "act" : ""} onClick={() => setDevice(k)} title={k} aria-label={k}><Icon size={15} /></button>)}
              <button onClick={runPreview} title="Reload preview" aria-label="Reload preview"><RotateCw size={14} /></button>
              <button onClick={() => setShowPreview(false)} title="Close preview" aria-label="Close preview"><X size={15} /></button>
            </div>
            <div className="cc-pv-stage"><iframe key={previewKey} title="Website preview" sandbox="allow-scripts" srcDoc={previewDoc} style={{ width: DEVICES[device] }} /></div>
          </section>
        )}

        {showAgent && (
          <aside className="cc-ag">
            <div className="cc-ag-h"><strong>Clyrion agent</strong><select aria-label="Model" defaultValue="auto"><option value="auto">Auto</option><option value="anthropic">Anthropic</option><option value="openai">OpenAI</option><option value="gemini">Gemini</option></select><button onClick={() => setShowAgent(false)} aria-label="Close agent"><X size={15} /></button></div>
            <div className="cc-thread" ref={threadRef}>
              {!msgs.length && (
                <div className="cc-empty">
                  <h2>What are we building?</h2>
                  <p>Describe a change. The agent proposes edits and you review them before anything touches your files.</p>
                  {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}
                </div>
              )}
              {msgs.map((m) => m.role === "user" ? <div key={m.id} className="cc-user">{m.text}</div> : (
                <div key={m.id} className="cc-agent">
                  {m.steps?.map((s) => <div key={s} className="step"><Check size={12} />{s}</div>)}
                  <p>{m.text}</p>
                  {m.proposal && (
                    <div className="cc-prop">
                      <div className="cc-prop-h">{m.proposal.title}</div>
                      {m.proposal.edits.map((e, i) => (
                        <div key={i} className="cc-diff"><div><span>{e.file}</span><em>+{e.text.trim().split("\n").length}</em></div><pre>{e.text.trim().split("\n").slice(0, 6).map((l, j) => <div key={j}><b>+</b>{l}</div>)}</pre></div>
                      ))}
                      {m.state === "open" && <div className="cc-prop-a"><button className="apply" onClick={() => applyProposal(m)}>Apply changes</button><button onClick={() => setState(m.id, "discarded")}>Discard</button></div>}
                      {m.state === "applied" && <div className="cc-prop-s ok"><Check size={13} />Applied. Save with Ctrl S.</div>}
                      {m.state === "discarded" && <div className="cc-prop-s">Discarded.</div>}
                    </div>
                  )}
                </div>
              ))}
              {busy && <div className="cc-busy"><i /><i /><i />Reading your project</div>}
            </div>
            <form className="cc-compose" onSubmit={(e) => { e.preventDefault(); send(prompt); }}>
              <textarea rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(prompt); } }} placeholder="Describe a change…" />
              <div><span className="chip">{file.name}</span><button disabled={!prompt.trim() || busy} type="submit" aria-label="Send"><ArrowUp size={16} /></button></div>
            </form>
          </aside>
        )}
      </div>

      <footer className="cc-st">
        <span className="br"><GitBranch size={12} />main{changed.length > 0 && "*"}</span>
        <span className={errors ? "err" : ""}><CircleAlert size={12} />{diags.length} problem{diags.length === 1 ? "" : "s"}</span>
        <span className="gap" />
        <span>Ln {cursor.ln}, Col {cursor.col}</span><span>Spaces: 2</span><span>UTF-8</span><span>{file.language}</span><span>Agent: {agentStatus}</span>
      </footer>

      {palette && (
        <div className="cc-ov" onMouseDown={() => setPalette(false)}>
          <div className="cc-pal" onMouseDown={(e) => e.stopPropagation()}>
            <input autoFocus value={paletteQ} onChange={(e) => setPaletteQ(e.target.value)} placeholder="Type a file name or command" onKeyDown={(e) => { if (e.key === "Enter" && commands[0]) { commands[0].run(); setPalette(false); } }} />
            {commands.map((c) => <button key={c.label} onClick={() => { c.run(); setPalette(false); }}>{c.label}</button>)}
            {!commands.length && <p>No matching command.</p>}
          </div>
        </div>
      )}

      {settingsOpen && (
        <div className="cc-ov" onMouseDown={() => setSettingsOpen(false)}>
          <section className="cc-settings" role="dialog" aria-modal="true" aria-label="Cly Code settings" onMouseDown={(e) => e.stopPropagation()}>
            <div className="cc-settings-h"><strong>Editor settings</strong><button onClick={() => setSettingsOpen(false)} aria-label="Close settings"><X size={16} /></button></div>
            <label>Font size<select value={editorFontSize} onChange={(e) => setEditorFontSize(e.target.value)}><option value="11px">11 px</option><option value="12px">12 px</option><option value="13px">13 px</option><option value="14px">14 px</option><option value="15px">15 px</option><option value="16px">16 px</option></select></label>
            <p>Changes apply immediately to the code editor.</p>
          </section>
        </div>
      )}

      <style jsx global>{`
        html,body{margin:0;background:#181818}
        .cc{--ink:#181818;--p1:#202020;--p2:#262626;--ln:#ffffff14;--tx:#f7faf5;--mu:#a0a0a0;--red:#555555;--co:#b8b8b8;--mono:Consolas,"Courier New",monospace;--serif:var(--font-lora,Lora),Georgia,serif;position:relative;inset:auto;flex:1 1 0;width:100%;height:100%;min-width:0;min-height:0;display:grid;grid-template-rows:46px minmax(0,1fr) 26px;background:var(--ink);color:var(--tx);font:13px/1.45 ui-sans-serif,system-ui,sans-serif}
        .cc *{box-sizing:border-box}.cc button,.cc input,.cc textarea,.cc select{font:inherit;color:inherit}.cc button{cursor:pointer;background:none;border:0}
        .cc button:focus-visible,.cc input:focus-visible,.cc select:focus-visible,.cc a:focus-visible{outline:2px solid var(--co);outline-offset:-2px}
        .cc-top{display:grid;grid-template-columns:1fr minmax(240px,420px) 1fr;align-items:center;padding:0 12px;border-bottom:1px solid var(--ln);background:var(--p1)}
        .cc-top-l,.cc-top-r{display:flex;align-items:center;gap:10px;min-width:0}.cc-top-r{justify-content:flex-end;gap:6px}
        .cc-logo{width:28px;height:28px;display:grid;place-items:center}.cc-logo img{width:22px;height:22px}
        .cc-proj{font:600 15px var(--serif)}.cc-branch{display:flex;align-items:center;gap:4px;padding:3px 8px;border-radius:6px;background:#ffffff0a;color:var(--mu);font-size:12px}
        .cc-cmd{display:flex;align-items:center;gap:8px;height:30px;padding:0 10px;border:1px solid var(--ln)!important;border-radius:8px;background:var(--ink)!important;color:var(--mu);font-size:12px}.cc-cmd:hover{border-color:#ffffff30!important}.cc-cmd .cc-pipe{margin-left:auto;color:#888888;font:13px var(--mono)}
        .cc-top-r button{display:flex;align-items:center;gap:6px;height:30px;padding:0 10px;border-radius:8px;color:var(--mu)}.cc-top-r button:hover{background:#ffffff0a;color:var(--tx)}.cc-top-r button.on{color:var(--tx);background:#ffffff0d}
        
        .cc-body{display:flex;min-height:0}
        .cc-act{width:50px;flex:none;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 0;background:var(--p1);border-right:1px solid var(--ln)}
        .cc-act button,.cc-act a{position:relative;width:38px;height:38px;display:grid;place-items:center;border-radius:9px;color:var(--mu)}.cc-act button:hover,.cc-act a:hover{color:var(--tx);background:#ffffff0a}.cc-act .sel{color:var(--tx);background:#ffffff0d}.cc-act .sel:before{content:"";position:absolute;left:-6px;top:9px;bottom:9px;width:2px;background:var(--co);border-radius:2px}
        .cc-act b{position:absolute;right:3px;top:3px;min-width:15px;height:15px;padding:0 4px;border-radius:8px;background:var(--red);font-size:10px;line-height:15px;text-align:center}
        .cc-act-end{margin-top:auto;display:flex;flex-direction:column;gap:4px}
        .cc-side{position:relative;width:236px;flex:none;overflow:auto;background:var(--p1);border-right:1px solid var(--ln)}
        .cc-side-h{height:40px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;font:600 14px var(--serif)}.cc-side-h button{width:26px;height:26px;display:grid;place-items:center;border-radius:6px;color:var(--mu)}.cc-side-h button:hover{background:#ffffff0d;color:var(--tx)}.cc-explorer-menu{position:absolute;z-index:20;right:10px;top:40px;width:176px;padding:5px;background:#292929;border:1px solid #ffffff20;border-radius:8px;box-shadow:0 12px 32px #0008}.cc-explorer-menu button{display:block;width:100%;padding:8px 10px;border-radius:5px;text-align:left;color:#ddd;font-size:12px}.cc-explorer-menu button:hover{background:#ffffff12;color:#fff}.cc-folder-item{display:flex;gap:7px;align-items:center;padding-left:22px;color:#c4c4c4}
        .cc-side.cc-dragging{outline:2px dashed #aaa;outline-offset:-7px;background:#ffffff0a}.cc-side.cc-dragging:after{content:"Drop files or folders to add them";position:absolute;inset:42px 10px 10px;display:grid;place-items:center;pointer-events:none;border:1px dashed #888;border-radius:10px;background:#181818dd;color:#eee;text-align:center;font-size:13px}.cc-folder{padding:6px 14px;color:var(--mu);font-size:12px}
        .cc-file{width:100%;display:flex;align-items:center;gap:9px;height:30px;padding:0 14px 0 22px;text-align:left;color:#c4c4c4}.cc-file:hover{background:#ffffff08}.cc-file.act{background:#55555526;color:#fff}.cc-file em{margin-left:auto;color:var(--co);font:600 11px var(--mono)}
        .ic{display:inline-grid;place-items:center;flex:none;width:18px;height:18px;border:0;border-radius:0;background:transparent;font:700 10px var(--mono);font-style:normal;font-variant-ligatures:none;-webkit-font-smoothing:antialiased}.ic.html{color:#e34f26;font-size:11px;letter-spacing:-1px}.ic.css{color:#1572b6;font-size:15px}.ic.javascript{color:#f7df1e;font-size:10px}
        .cc-note{margin:10px 14px;color:var(--mu);font-size:12px;line-height:1.6}
        .cc-sfield{display:flex;align-items:center;gap:8px;height:32px;margin:2px 12px 10px;padding:0 10px;border:1px solid var(--ln);border-radius:8px;background:var(--ink);color:var(--mu)}.cc-sfield input{flex:1;min-width:0;border:0;outline:0;background:none}
        .cc-hit{width:100%;display:block;padding:6px 14px;text-align:left}.cc-hit:hover{background:#ffffff08}.cc-hit span{display:block;color:var(--co);font-size:11px}.cc-hit code{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:12px var(--mono);color:#c4c4c4}
        .cc-ed{flex:1;min-width:0;display:flex;flex-direction:column;background:#242424}
        .cc-tabs{height:38px;flex:none;display:flex;overflow-x:auto;background:var(--p1);border-bottom:1px solid var(--ln)}
        .cc-tabs button{display:flex;align-items:center;gap:10px;padding:0 10px 0 14px;border-right:1px solid var(--ln);color:var(--mu);font-size:12px;white-space:nowrap}.cc-tabs button.act{background:#242424;color:var(--tx);box-shadow:inset 0 -2px var(--co)}
        .cc-tabs span{width:18px;height:18px;display:grid;place-items:center;border-radius:4px}.cc-tabs span:hover{background:#ffffff14}.cc-tabs u{width:8px;height:8px;border-radius:50%;background:var(--co)}
        .cc-crumb{height:28px;flex:none;display:flex;justify-content:space-between;align-items:center;padding:0 16px;color:var(--mu);font-size:12px}
        .cc-code{position:relative;flex:1;min-height:90px;display:flex;overflow:hidden}
        .cc-gutter{width:54px;flex:none;padding:12px 12px 12px 0;overflow:hidden;text-align:right;color:#777777;font:12px/22px var(--mono);font-variant-ligatures:none;-webkit-font-smoothing:antialiased;user-select:none}.cc-gutter span{display:block}.cc-gutter .cur{color:var(--tx)}
        .cc-layer,.cc-input{position:absolute;inset:0 0 0 54px;width:calc(100% - 54px);height:100%;margin:0;padding:12px 16px;border:0;overflow:auto;white-space:pre;tab-size:2;font:var(--cc-editor-font-size,12px)/22px var(--mono);letter-spacing:0;font-variant-ligatures:none;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
        .cc-layer{pointer-events:none;color:#d0d0d0}.cc-input{z-index:2;resize:none;outline:0;background:none;color:transparent;-webkit-text-fill-color:transparent;caret-color:#fff}.cc-input::selection{background:#b8b8b840;-webkit-text-fill-color:transparent}
        .tk-c{color:#6a9955;font-style:italic}.tk-s{color:#ce9178}.tk-n{color:#b5cea8}.tk-k{color:#c586c0}.tk-t{color:#569cd6}.tk-p{color:#9cdcfe}.tk-x{color:#d4d4d4}
        .cc-bottom{height:180px;flex:none;display:flex;flex-direction:column;border-top:1px solid var(--ln);background:var(--p1)}
        .cc-btabs{height:34px;flex:none;display:flex;align-items:center;gap:2px;padding:0 8px;border-bottom:1px solid var(--ln)}.cc-btabs button{height:26px;padding:0 10px;border-radius:6px;color:var(--mu);font-size:12px}.cc-btabs button.act{color:var(--tx);background:#ffffff0d}.cc-btabs .x{margin-left:auto;width:26px;padding:0;display:grid;place-items:center}
        .cc-btabs b{margin-left:6px;padding:0 6px;border-radius:8px;background:#ffffff14;font-size:11px}.cc-btabs b.err,.cc-st .err{background:#555;color:#eee}
        .cc-term{flex:1;overflow:auto;padding:8px 14px;font:12px/20px var(--mono);font-variant-ligatures:none;-webkit-font-smoothing:antialiased;color:#c4c4c4}.cc-term .cmd{color:#4ec9b0}.cc-term .error,.cc-diag .error{color:#f48771}.cc-term .ok{color:#89d185}.cc-term form{display:flex;gap:8px}.cc-term form span{color:var(--co)}.cc-term input{flex:1;border:0;outline:0;background:none;font:inherit}
        .cc-diag{width:100%;display:flex;align-items:center;gap:8px;padding:3px 0;text-align:left;font:12px var(--mono)}.cc-diag span{margin-left:auto;color:var(--mu)}.cc-diag .error{color:#f48771}.cc-diag .warn{color:#dcdcaa}.cc-term .ok{display:flex;align-items:center;gap:8px;color:#89d185;font-family:inherit}
        .cc-pv{width:34%;min-width:280px;flex:none;display:flex;flex-direction:column;border-left:1px solid var(--ln);background:var(--p2)}
        .cc-pv-bar{height:38px;flex:none;display:flex;align-items:center;gap:4px;padding:0 8px 0 12px;border-bottom:1px solid var(--ln)}.cc-pv-bar .dot{width:7px;height:7px;border-radius:50%;background:#a0a0a0;margin-right:6px}.cc-pv-bar .url{flex:1;margin-right:6px;padding:4px 10px;border-radius:6px;background:var(--ink);color:var(--mu);font-size:12px}
        .cc-pv-bar button{width:26px;height:26px;display:grid;place-items:center;border-radius:6px;color:var(--mu)}.cc-pv-bar button:hover,.cc-pv-bar .act{background:#ffffff0d;color:var(--tx)}
        .cc-pv-stage{flex:1;min-height:0;display:flex;justify-content:center;overflow:auto;background:#1b1b1b}.cc-pv iframe{max-width:100%;height:100%;border:0;background:transparent}
        .cc-ag{width:340px;flex:none;display:flex;flex-direction:column;border-left:1px solid var(--ln);background:var(--p1)}
        .cc-ag-h{height:40px;flex:none;display:flex;align-items:center;gap:8px;padding:0 10px 0 16px;border-bottom:1px solid var(--ln)}.cc-ag-h strong{font:600 15px var(--serif);margin-right:auto}.cc-ag-h select{height:26px;padding:0 6px;border:1px solid var(--ln);border-radius:6px;background:var(--ink);font-size:12px}.cc-ag-h button{width:26px;height:26px;display:grid;place-items:center;color:var(--mu)}
        .cc-thread{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:16px}
        .cc-empty{margin:auto 0}.cc-empty h2{margin:0 0 8px;font:500 24px/1.2 var(--serif)}.cc-empty p{margin:0 0 16px;color:var(--mu);font:14px/1.6 var(--serif)}.cc-empty button{display:block;width:100%;margin-top:6px;padding:10px 12px;border:1px solid var(--ln);border-radius:8px;text-align:left}.cc-empty button:hover{border-color:#777;background:#55555514}
        .cc-user{align-self:flex-end;max-width:88%;padding:8px 12px;border-radius:12px 12px 3px 12px;background:#55555533}
        .cc-agent p{margin:0 0 10px;font:14px/1.65 var(--serif)}.cc-agent .step{display:flex;align-items:center;gap:7px;margin-bottom:4px;color:var(--mu);font-size:12px}.cc-agent .step svg{color:#a0a0a0}
        .cc-prop{border:1px solid var(--ln);border-radius:10px;overflow:hidden;background:var(--ink)}.cc-prop-h{padding:9px 12px;border-bottom:1px solid var(--ln);font-weight:600}
        .cc-diff>div{display:flex;justify-content:space-between;padding:6px 12px;background:#ffffff06;font-size:12px}.cc-diff em{color:#a0a0a0;font:12px var(--mono);font-style:normal}.cc-diff pre{margin:0;padding:6px 12px;overflow-x:auto;font:11px/18px var(--mono);font-variant-ligatures:none;-webkit-font-smoothing:antialiased;color:#c8c8c8}.cc-diff pre div{background:#a0a0a014;white-space:pre}.cc-diff b{display:inline-block;width:14px;color:#a0a0a0}
        .cc-prop-a{display:flex;gap:8px;padding:10px 12px}.cc-prop-a button{height:30px;padding:0 12px;border:1px solid var(--ln);border-radius:7px}.cc-prop-a .apply{background:#555;border-color:#666;color:#fff;font-weight:600}.cc-prop-a .apply:hover{background:#666666}
        .cc-prop-s{display:flex;align-items:center;gap:6px;padding:10px 12px;color:var(--mu);font-size:12px}.cc-prop-s.ok{color:#a0a0a0}
        .cc-busy{display:flex;align-items:center;gap:5px;color:var(--mu);font-size:12px}.cc-busy i{width:5px;height:5px;border-radius:50%;background:var(--co);animation:ccp 1s infinite}.cc-busy i:nth-child(2){animation-delay:.15s}.cc-busy i:nth-child(3){animation-delay:.3s;margin-right:6px}
        @keyframes ccp{50%{opacity:.25}}@media(prefers-reduced-motion:reduce){.cc-busy i{animation:none}}
        .cc-compose{margin:0 12px 12px;border:1px solid var(--ln);border-radius:10px;background:var(--ink)}.cc-compose:focus-within{border-color:#ffffff40}.cc-compose textarea{display:block;width:100%;padding:10px 12px 0;resize:none;border:0;outline:0;background:none;line-height:1.5}.cc-compose>div{display:flex;align-items:center;justify-content:space-between;padding:6px 8px}
        .cc-compose .chip{padding:2px 8px;border-radius:5px;background:#ffffff0d;color:var(--mu);font:11px var(--mono)}.cc-compose button{width:28px;height:28px;display:grid;place-items:center;border-radius:7px;background:#555;color:#fff}.cc-compose button:disabled{opacity:.35;cursor:default}
        .cc-settings{width:min(380px,92vw);align-self:flex-start;margin-top:12vh;padding:16px;border:1px solid #ffffff22;border-radius:12px;background:#262626;box-shadow:0 24px 60px #000a}.cc-settings-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;font-size:15px}.cc-settings-h button{width:28px;height:28px;display:grid;place-items:center}.cc-settings label{display:flex;align-items:center;justify-content:space-between;color:#ddd}.cc-settings select{padding:6px 8px;border:1px solid #ffffff22;border-radius:6px;background:#181818}.cc-settings p{margin:12px 0 0;color:#999;font-size:12px}.cc-st{display:flex;align-items:center;gap:16px;padding:0 12px;background:#343434;color:#d5d5d5;font-size:12px}.cc-st span{display:flex;align-items:center;gap:5px}.cc-st .gap{flex:1}.cc-st .err{background:#00000040;padding:0 6px;border-radius:4px}
        .cc-ov{position:fixed;inset:0;z-index:50;display:flex;justify-content:center;padding-top:12vh;background:#0009}.cc-pal{width:min(520px,92vw);max-height:60vh;overflow:auto;align-self:flex-start;border:1px solid #ffffff22;border-radius:12px;background:var(--p2);box-shadow:0 24px 60px #000a}
        .cc-pal input{width:100%;height:46px;padding:0 16px;border:0;border-bottom:1px solid var(--ln);outline:0;background:none;font-size:14px}.cc-pal button{display:block;width:100%;padding:9px 16px;text-align:left}.cc-pal button:hover,.cc-pal button:first-of-type{background:#55555526}.cc-pal p{margin:0;padding:12px 16px;color:var(--mu)}
        @media(max-width:1200px){.cc-pv{display:none}}
        @media(max-width:900px){.cc-side{display:none}.cc-ag{width:300px}.cc-top{grid-template-columns:1fr auto}.cc-cmd{display:none}}
        @media(max-width:640px){.cc-ag{display:none}.cc-top-r button:not(.cc-run){font-size:0;gap:0}.cc-st span:nth-child(n+5){display:none}}
      `}</style>
    </div>
  );
}
