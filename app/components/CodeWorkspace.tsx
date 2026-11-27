"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Blocks, CircleAlert, Files, GitBranch, House, Search, Settings, Eye, Terminal } from "lucide-react";

type ProjectFile = { name: string; language: string; content: string };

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
    <span class="eyebrow">MADE WITH CLAY CODE</span>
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
  background: #101010;
}

* { box-sizing: border-box; }

body {
  min-height: 100vh;
  margin: 0;
  display: grid;
  place-items: center;
  background:
    radial-gradient(circle at 75% 20%, #55201f 0, transparent 34%),
    #101010;
}

.hero {
  width: min(900px, 100%);
  padding: 72px 9%;
}

.eyebrow {
  color: #ed7771;
  font-size: 11px;
  letter-spacing: .22em;
}

h1 {
  margin: 24px 0 18px;
  font-size: clamp(48px, 8vw, 92px);
  line-height: .98;
  letter-spacing: -.07em;
}

h1 span { color: #e45b55; }
p { color: #a7a7a7; font-size: 17px; }

.button {
  display: inline-flex;
  gap: 24px;
  margin-top: 28px;
  padding: 14px 18px;
  border-radius: 8px;
  color: white;
  background: #b41f1f;
  text-decoration: none;
}` },
  { name: "script.js", language: "javascript", content: `const button = document.querySelector(".button");

button?.addEventListener("click", () => {
  console.log("Your next idea starts here.");
});` },
];

const fileIcon = (name: string) => name.endsWith(".html") ? "◇" : name.endsWith(".css") ? "#" : name.endsWith(".js") ? "JS" : "TS";


function highlightSource(source: string) {
  const tokenPattern = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|<\/?[A-Za-z][\w:-]*|\b(?:const|let|var|function|return|if|else|for|while|async|await|import|from|export|default|class|new|this|throw|try|catch|true|false|null|undefined)\b|\b\d+(?:\.\d+)?\b|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[{}()[\];,.<>:=+\/?!-])/g;
  const nodes = [];
  let cursor = 0;
  for (const match of source.matchAll(tokenPattern)) {
    const token = match[0];
    const index = match.index ?? 0;
    if (index > cursor) nodes.push(source.slice(cursor, index));
    let kind = "plain";
    if (/^(\/\/|#|\/\*|<!--)/.test(token)) kind = "comment";
    else if (/^["']/.test(token)) kind = "string";
    else if (/^\d/.test(token)) kind = "number";
    else if (/^<\/?[A-Za-z]/.test(token)) kind = "tag";
    else if (/^(const|let|var|function|return|if|else|for|while|async|await|import|from|export|default|class|new|this|throw|try|catch)\b/.test(token)) kind = "keyword";
    else if (/^[{}()[\];,.<>:=+\/?!-]$/.test(token)) kind = "punctuation";
    nodes.push(<span className={kind} key={index}>{token}</span>);
    cursor = index + token.length;
  }
  if (cursor < source.length) nodes.push(source.slice(cursor));
  return nodes;
}
type ClayIconName = "explorer" | "search" | "extensions" | "settings" | "home" | "preview" | "problems" | "source-control";
const clayIcons = { explorer: Files, search: Search, extensions: Blocks, settings: Settings, home: House, preview: Eye, problems: CircleAlert, "source-control": GitBranch };
function ClayIcon({ name }: { name: ClayIconName }) {
  const Icon = clayIcons[name];
  return <Icon size={19} strokeWidth={1.65} aria-hidden="true" />;
}

export default function CodeWorkspace() {
  const [files, setFiles] = useState(starterFiles);
  const [activeFile, setActiveFile] = useState("index.html");
  const [openFiles, setOpenFiles] = useState(["index.html", "style.css"]);
  const [showProblems, setShowProblems] = useState(false);
  const [showTerminal, setShowTerminal] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const [showAssistant, setShowAssistant] = useState(true);
  const [assistantPrompt, setAssistantPrompt] = useState("");
  const [assistantNotice, setAssistantNotice] = useState("");
  const [activePanel, setActivePanel] = useState<"files" | "search" | "extensions" | "source-control">("files");
  const [searchQuery, setSearchQuery] = useState("");

  const currentFile = files.find((file) => file.name === activeFile) ?? files[0];
  const previewDocument = useMemo(() => {
    const html = files.find((file) => file.name === "index.html")?.content ?? "";
    const css = files.find((file) => file.name === "style.css")?.content ?? "";
    const js = files.find((file) => file.name === "script.js")?.content ?? "";
    return html
      .replace(/<link[^>]*href=["']style\.css["'][^>]*>/i, `<style>${css}</style>`)
      .replace(/<script[^>]*src=["']script\.js["'][^>]*><\/script>/i, `<script>${js.replace(/<\/script/gi, "<\\/script")}</script>`);
  }, [files]);

  const updateCurrentFile = (value: string) => {
    setFiles((previous) => previous.map((file) => file.name === activeFile ? { ...file, content: value } : file));
  };

  const openFile = (name: string) => {
    setActiveFile(name);
    setOpenFiles((previous) => previous.includes(name) ? previous : [...previous, name]);
  };

  const addFile = () => {
    let index = 1;
    let name = "new-file.js";
    while (files.some((file) => file.name === name)) {
      index += 1;
      name = `new-file-${index}.js`;
    }
    setFiles((previous) => [...previous, { name, language: "javascript", content: "// Start building something new.\n" }]);
    setOpenFiles((previous) => [...previous, name]);
    setActiveFile(name);
  };

  const askAssistant = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!assistantPrompt.trim()) return;
    setAssistantNotice("Clay Code AI editing is not connected yet. Your prompt is ready for the next integration stage.");
  };

  return (
    <div className="cc-shell">
      <aside className="cc-activity" aria-label="Activity bar">
        <Link href="/workspace" className="cc-mark" title="Back to Clyrion workspace"><img src="/clyrion-mark-red.svg" alt="Clyrion" /></Link>
        <button className={activePanel === "files" ? "selected" : ""} onClick={() => setActivePanel("files")} title="Explorer" aria-label="Explorer"><ClayIcon name="explorer" /></button>
        <button className={activePanel === "search" ? "selected" : ""} onClick={() => setActivePanel("search")} title="Search" aria-label="Search"><ClayIcon name="search" /></button>
        <button className={activePanel === "source-control" ? "selected" : ""} onClick={() => setActivePanel("source-control")} title="Source Control" aria-label="Source Control"><ClayIcon name="source-control" /></button>
        <button className={activePanel === "extensions" ? "selected" : ""} onClick={() => setActivePanel("extensions")} title="Extensions" aria-label="Extensions"><ClayIcon name="extensions" /></button>
        <div className="cc-activity-bottom"><Link href="/workspace" title="Clyrion workspace"><ClayIcon name="home" /></Link><button title="Settings" aria-label="Settings"><ClayIcon name="settings" /></button></div>
      </aside>

      <aside className="cc-explorer">
        <div className="cc-explorer-heading"><span>{activePanel === "files" ? "EXPLORER" : activePanel.toUpperCase()}</span><button onClick={addFile} title="New file">＋</button></div>
        {activePanel === "files" ? <>
          <div className="cc-project-name">⌄ &nbsp; CLYRION STARTER</div>
          <div className="cc-file-list">
            {files.map((file) => <button key={file.name} className={activeFile === file.name ? "active" : ""} onClick={() => openFile(file.name)}><span className={`cc-file-icon ${file.language}`}>{fileIcon(file.name)}</span>{file.name}</button>)}
          </div>
          <div className="cc-explorer-foot"><span>OPEN EDITORS</span><span>{openFiles.length}</span></div>
          <div className="cc-open-list">{openFiles.map((name) => <button key={name} onClick={() => openFile(name)}>{name}</button>)}</div>
        </> : activePanel === "search" ? <>
          <div className="cc-panel-intro">Find anything in this project.</div>
          <div className="cc-search-field"><ClayIcon name="search" /><input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search files..." aria-label="Search project files" /></div>
          <div className="cc-search-results">{files.filter((file) => !searchQuery.trim() || file.name.toLowerCase().includes(searchQuery.toLowerCase()) || file.content.toLowerCase().includes(searchQuery.toLowerCase())).map((file) => <button key={file.name} onClick={() => openFile(file.name)}><span className={`cc-file-icon ${file.language}`}>{fileIcon(file.name)}</span><span><strong>{file.name}</strong><small>{file.language}</small></span></button>)}{files.every((file) => !file.name.toLowerCase().includes(searchQuery.toLowerCase()) && !file.content.toLowerCase().includes(searchQuery.toLowerCase())) && <p>No matches found.</p>}</div>
        </> : activePanel === "source-control" ? <>
          <div className="cc-panel-intro">Review project changes and connect a repository.</div>
          <div className="cc-source-control-card"><ClayIcon name="source-control" /><div><strong>Source control is not connected</strong><small>Clay Code is currently running as a browser prototype.</small></div></div>
          <div className="cc-extension-note">Git operations will become available when the workspace is connected to a repository runtime.</div>
        </> : <>
          <div className="cc-panel-intro">A focused toolkit for your workspace.</div>
          <div className="cc-extension-card"><span className="cc-extension-glyph html">5</span><div><strong>HTML Language Support</strong><small>Syntax highlighting · Built in</small></div><span className="cc-extension-check">✓</span></div>
          <div className="cc-extension-card"><span className="cc-extension-glyph css">✳</span><div><strong>CSS Language Support</strong><small>Syntax highlighting · Built in</small></div><span className="cc-extension-check">✓</span></div>
          <div className="cc-extension-card"><span className="cc-extension-glyph js">JS</span><div><strong>JavaScript Support</strong><small>Syntax highlighting · Built in</small></div><span className="cc-extension-check">✓</span></div>
          <div className="cc-extension-note">More extensions will appear as the Clay Code runtime evolves.</div>
        </>}
      </aside>

      <main className="cc-main">
        <header className="cc-titlebar">
          <div className="cc-title-left">
            <div className="cc-window-controls" aria-hidden="true"><i /><i /><i /></div>
            <div className="cc-brand-lockup"><span className="cc-brand-mark">C</span><strong>Clay Code</strong><span className="cc-repo-pill">clyrion-ai</span></div>
          </div>
          <div className="cc-title-actions"><span className="cc-save-status"><i /> Local preview</span><button onClick={() => setShowTerminal((value) => !value)} className={showTerminal ? "on" : ""} title="Toggle terminal"><Terminal size={15} /> <span>Terminal</span></button><button onClick={() => setShowAssistant((value) => !value)} className={showAssistant ? "on" : ""}><span className="cc-ai-spark">✦</span> <span>AI Assistant</span></button></div>
        </header>

        <div className="cc-workarea">
          <section className="cc-editor-column">
            <div className="cc-tabs">
              {openFiles.map((name) => <button key={name} onClick={() => setActiveFile(name)} className={activeFile === name ? "active" : ""}><span className={`cc-tab-icon ${files.find((file) => file.name === name)?.language ?? "text"}`}>{fileIcon(name)}</span> <span>{name}</span><i onClick={(event) => { event.stopPropagation(); setOpenFiles((previous) => previous.filter((item) => item !== name)); if (activeFile === name) setActiveFile(files.find((file) => file.name !== name)?.name ?? "index.html"); }}>×</i></button>)}
              <div className="cc-tabs-spacer" />
              <button className="cc-icon-button" onClick={() => setShowTerminal((value) => !value)} title="Toggle terminal" aria-label="Toggle terminal"><Terminal size={16} strokeWidth={1.6} /></button>
              <button className="cc-icon-button" onClick={() => setShowPreview((value) => !value)} title="Toggle preview"><ClayIcon name="preview" /></button>
              <button className={showProblems ? "cc-icon-button selected" : "cc-icon-button"} onClick={() => setShowProblems((value) => !value)} title="Toggle problems"><ClayIcon name="problems" /></button>
            </div>

            <div className="cc-editor-heading"><span>{currentFile.name}</span><span>{currentFile.language.toUpperCase()}</span></div>
            <div className="cc-code-editor">
              <div className="cc-line-numbers" aria-hidden="true">{currentFile.content.split("\n").map((_, index) => <span key={index}>{index + 1}</span>)}</div>
              <pre className="cc-highlight-layer" aria-hidden="true">{highlightSource(currentFile.content)}{"\n"}</pre>
              <textarea className="cc-code-input" spellCheck={false} aria-label={`Edit ${currentFile.name}`} value={currentFile.content} onChange={(event) => updateCurrentFile(event.target.value)} onScroll={(event) => { const layer = event.currentTarget.previousElementSibling as HTMLPreElement | null; if (layer) { layer.scrollTop = event.currentTarget.scrollTop; layer.scrollLeft = event.currentTarget.scrollLeft; } }} />
            </div>

            {showProblems && <section className="cc-problems">
              <div className="cc-problems-heading"><strong>DIAGNOSTICS</strong><button onClick={() => setShowProblems(false)} aria-label="Close diagnostics">×</button></div>
              <div className="cc-problems-empty"><span>i</span><div><strong>Diagnostics are not connected</strong><small>This editor does not currently run a compiler or linter.</small></div></div>
            </section>}

            {showTerminal && <section className="cc-terminal"><div className="cc-terminal-heading"><strong>TERMINAL</strong><span>Browser preview</span><button onClick={() => setShowTerminal(false)} aria-label="Close terminal">×</button></div><div className="cc-terminal-body"><span className="cc-terminal-prompt">›</span><div><strong>Terminal runtime is not connected</strong><small>Command execution will be enabled when Clay Code is connected to a secure workspace runtime.</small></div></div></section>}
          </section>

          {showPreview && <section className="cc-preview">
            <div className="cc-preview-toolbar"><span className="cc-preview-label"><i /> Preview</span><span className="cc-preview-url">localhost:3000</span><button onClick={() => setShowPreview(false)} title="Close preview">×</button></div>
            <iframe title="Website preview" sandbox="allow-scripts" srcDoc={previewDocument} />
          </section>}
        </div>

        {showAssistant && <aside className="cc-assistant">
          <div className="cc-assistant-heading"><div><span>✧</span><strong>Clyrion AI</strong></div><button onClick={() => setShowAssistant(false)} aria-label="Close AI assistant">×</button></div>
          <div className="cc-assistant-body"><div className="cc-ai-orb">✧</div><h2>Build with Clyrion AI</h2><p>Describe a change, ask a question, or plan your next feature. AI file editing will connect in the next stage.</p><div className="cc-suggestion" onClick={() => setAssistantPrompt("Create a responsive hero section for this website.")}>Create a responsive hero section <span>↗</span></div><div className="cc-suggestion" onClick={() => setAssistantPrompt("Review this project and suggest improvements.")}>Review this project <span>↗</span></div></div>
          <form className="cc-ai-input" onSubmit={askAssistant}><textarea value={assistantPrompt} onChange={(event) => setAssistantPrompt(event.target.value)} placeholder="Ask Clyrion to build..." rows={3} /><button disabled={!assistantPrompt.trim()} type="submit" aria-label="Send prompt">↑</button></form>
          {assistantNotice && <p className="cc-ai-notice">{assistantNotice}</p>}
        </aside>}
      </main>

      <footer className="cc-statusbar"><span className="cc-status-brand"><b>✳</b> Clay Code</span><span>Workspace</span><span>UTF-8</span><span>Ln {currentFile.content.split("\n").length}, Col 1</span><span>Preview mode</span></footer>

      <style jsx global>{`
        html,body{margin:0;min-height:100%;background:#202022;color:#f3f3f4}
        .cc-shell{--bg:#161616;--panel:#181818;--line:rgba(255,255,255,.06);--muted:#85858d;--text:#f1f1f3;--red:#b91c1c;position:fixed;inset:0;display:flex;overflow:hidden;background:var(--bg);color:var(--text);font:inherit;letter-spacing:-.01em}
        .cc-shell *{box-sizing:border-box}.cc-shell button,.cc-shell input,.cc-shell textarea{font:inherit}.cc-shell button{color:inherit;cursor:pointer}
        .cc-activity{width:62px;flex:0 0 62px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 0;background:#1c1c1e;border-right:1px solid var(--line)}
        .cc-mark{width:38px;height:40px;display:grid;place-items:center;margin-bottom:17px}.cc-mark img{width:24px;height:24px;object-fit:contain;filter:drop-shadow(0 3px 9px #b41f1f30)}
        .cc-activity>button,.cc-activity-bottom button,.cc-activity-bottom a{position:relative;width:42px;height:42px;display:grid;place-items:center;border:0;border-radius:12px;background:transparent;color:#777780;text-decoration:none;transition:background .18s,color .18s}
        .cc-activity>button:hover,.cc-activity-bottom button:hover,.cc-activity-bottom a:hover{background:#ffffff0a;color:#ededf0}.cc-activity>button.selected{background:#ffffff0d;color:#f4f4f5;box-shadow:inset 0 0 0 1px #ffffff0d}.cc-activity>button.selected:before{content:"";position:absolute;left:-10px;top:11px;bottom:11px;width:2px;border-radius:2px;background:#d45a55}
        .cc-activity-bottom{margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:8px}
        .cc-explorer{width:250px;flex:0 0 250px;display:flex;flex-direction:column;background:#181818;border-right:1px solid var(--line);min-width:0}
        .cc-explorer-heading{height:58px;display:flex;align-items:center;justify-content:space-between;padding:0 19px;color:#a3a3ab;font-size:10px;font-weight:700;letter-spacing:.15em}
        .cc-explorer-heading button{width:29px;height:29px;display:grid;place-items:center;border:0;border-radius:8px;background:transparent;color:#a5a5ad;font-size:20px}.cc-explorer-heading button:hover{background:#ffffff0c;color:white}
        .cc-project-name{height:42px;display:flex;align-items:center;padding:0 18px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);color:#dedee2;font-size:11px;font-weight:600;letter-spacing:.055em}
        .cc-file-list{padding:11px 9px}.cc-file-list button{width:100%;height:37px;display:flex;align-items:center;gap:11px;padding:0 11px;border:0;border-radius:8px;background:transparent;text-align:left;color:#b7b7bf;font-size:12px;transition:background .16s,color .16s}.cc-file-list button:hover{background:#ffffff08;color:#fff}.cc-file-list button.active{background:#ffffff0c;color:#fff}
        .cc-file-icon,.cc-tab-icon{width:19px;height:19px;display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:5px;font-size:10px;font-weight:700;letter-spacing:-.04em}
        .cc-file-icon.html,.cc-tab-icon.html{color:#f29a78;background:#59382f}.cc-file-icon.css,.cc-tab-icon.css{color:#8dbbff;background:#2c405a}.cc-file-icon.javascript,.cc-tab-icon.javascript{color:#eadb83;background:#514a2c}.cc-file-icon.typescript,.cc-tab-icon.typescript{color:#8dbbff;background:#2c405a}
        .cc-explorer-foot{display:flex;justify-content:space-between;margin-top:18px;padding:14px 19px 10px;border-top:1px solid var(--line);color:#85858d;font-size:9px;font-weight:700;letter-spacing:.14em}
        .cc-open-list button{display:block;width:100%;padding:7px 19px;border:0;background:transparent;text-align:left;color:#8e8e97;font-size:11px}.cc-open-list button:hover{color:#eee}
        .cc-panel-intro{padding:2px 19px 14px;color:#85858d;font-size:11px;line-height:1.65}
        .cc-source-control-card{display:flex;gap:12px;align-items:flex-start;margin:2px 12px;padding:13px;border:1px solid #ffffff0e;border-radius:10px;background:#ffffff04;color:#9999a1}.cc-source-control-card>svg{flex:none;margin-top:2px;color:#d5d5dc}.cc-source-control-card div{display:flex;flex-direction:column;gap:5px}.cc-source-control-card strong{font-size:11px;font-weight:600;color:#d8d8de}.cc-source-control-card small{font-size:10px;line-height:1.6;color:#85858d}
        .cc-search-field{height:37px;display:flex;align-items:center;gap:8px;margin:0 13px 12px;padding:0 10px;border:1px solid #44444b;border-radius:9px;background:#1b1b1e;color:#888891}.cc-search-field:focus-within{border-color:#777780;box-shadow:0 0 0 3px #ffffff08}.cc-search-field svg{width:16px;height:16px;flex:none}.cc-search-field input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:#eee;font-size:11px}.cc-search-field input::placeholder{color:#74747d}
        .cc-search-results{padding:0 9px}.cc-search-results button{width:100%;display:flex;align-items:center;gap:10px;padding:9px 10px;border:0;border-radius:8px;background:transparent;text-align:left}.cc-search-results button:hover{background:#ffffff09}.cc-search-results button span:last-child{display:flex;flex-direction:column;gap:1px}.cc-search-results strong{color:#d9d9de;font-size:11px;font-weight:500}.cc-search-results small{color:#777780;font-size:9px}.cc-search-results p{padding:8px 10px;color:#898991;font-size:11px}
        .cc-extension-card{display:flex;align-items:center;gap:10px;margin:0 10px 6px;padding:11px 9px;border:1px solid transparent;border-radius:10px}.cc-extension-card:hover{border-color:#ffffff0d;background:#ffffff06}.cc-extension-glyph{width:30px;height:30px;display:grid;place-items:center;border-radius:8px;font-size:11px;font-weight:700}.cc-extension-glyph.html{color:#f29a78;background:#59382f}.cc-extension-glyph.css{color:#8dbbff;background:#2c405a}.cc-extension-glyph.js{color:#eadb83;background:#514a2c}.cc-extension-card div{display:flex;flex:1;flex-direction:column;gap:2px;min-width:0}.cc-extension-card strong{color:#dedee2;font-size:10px;font-weight:600}.cc-extension-card small{color:#85858d;font-size:9px}.cc-extension-check{color:#83b99b;font-size:13px}.cc-extension-note{margin:14px 19px;color:#777780;font-size:10px;line-height:1.6}
        .cc-main{display:grid;grid-template-columns:minmax(0,1fr) 310px;grid-template-rows:58px minmax(0,1fr);flex:1;min-width:0;min-height:0;padding-bottom:29px}
        .cc-titlebar{grid-column:1/-1;grid-row:1;height:58px;display:flex;align-items:center;justify-content:space-between;padding:0 18px;border-bottom:1px solid var(--line);background:#161616}
        .cc-title-left{display:flex;align-items:center;gap:16px;min-width:0}.cc-window-controls{display:flex;align-items:center;gap:6px}.cc-window-controls i{width:10px;height:10px;border-radius:50%;background:#ff5f56}.cc-window-controls i:nth-child(2){background:#ffbd2e}.cc-window-controls i:nth-child(3){background:#27c93f}
        .cc-brand-lockup{display:flex;align-items:center;gap:8px;padding-left:14px;border-left:1px solid var(--line);white-space:nowrap}.cc-brand-mark{width:19px;height:19px;display:grid;place-items:center;border-radius:5px;background:#b91c1c;color:#fff;font-size:11px;font-weight:700}.cc-brand-lockup strong{color:#f1f1f3;font-size:12px;font-weight:600}.cc-repo-pill{padding:4px 7px;border-radius:5px;background:#ffffff0a;color:#85858d;font-size:10px}
        .cc-breadcrumb,.cc-title-actions{display:flex;align-items:center;gap:12px;color:#777780;font-size:11px}.cc-breadcrumb a{color:#a4a4ac;text-decoration:none}.cc-breadcrumb a:hover{color:#fff}.cc-breadcrumb strong{color:#f1f1f3;font-weight:600}
        .cc-title-actions button{display:flex;align-items:center;gap:8px;padding:8px 13px;border:1px solid #ffffff16;border-radius:9px;background:#ffffff08;color:#e0e0e4;font-size:11px;transition:background .16s,border-color .16s}.cc-title-actions button:hover{background:#ffffff0d;border-color:#ffffff25}.cc-title-actions button.on{border-color:#9d4c493f;background:#b41f1f14;color:#f0c2bf}.cc-ai-spark{color:#e17b75;font-size:15px}
        .cc-save-status{display:flex;align-items:center;gap:7px;color:#9999a1}.cc-save-status i{width:6px;height:6px;border-radius:50%;background:#79b58e;box-shadow:0 0 0 3px #79b58e17}
        .cc-workarea{grid-column:1;grid-row:2;display:flex;min-height:0;min-width:0;padding:17px;gap:14px;background:#202022}
        .cc-editor-column{display:flex;flex:1;flex-direction:column;min-width:0;min-height:0;overflow:hidden;border:1px solid #ffffff0e;border-radius:13px;background:#1e1e1e;box-shadow:0 12px 35px #00000012}
        .cc-tabs{height:46px;flex:0 0 46px;display:flex;align-items:stretch;overflow-x:auto;background:#181818;border-bottom:1px solid var(--line)}
        .cc-tabs>button:not(.cc-icon-button){min-width:130px;display:flex;align-items:center;gap:9px;padding:0 15px;border:0;border-right:1px solid #ffffff09;border-top:2px solid transparent;background:transparent;color:#92929b;font-size:11px}.cc-tabs>button.active{border-top-color:#d66a64;background:#1e1e1e;color:#f1f1f3}.cc-tabs>button i{margin-left:auto;font-style:normal;font-size:15px;color:#777780}.cc-tabs>button i:hover{color:white}
        .cc-tabs-spacer{flex:1}.cc-tabs .cc-icon-button{width:40px;flex:none;display:grid;place-items:center;border:0;background:transparent;color:#85858d}.cc-tabs .cc-icon-button svg{width:16px;height:16px}.cc-tabs .cc-icon-button:hover,.cc-tabs .cc-icon-button.selected{color:#f0aaa5}
        .cc-editor-heading{height:38px;display:flex;align-items:center;justify-content:space-between;padding:0 19px;color:#8f8f98;font-size:10px}.cc-editor-heading span:last-child{padding:3px 7px;border:1px solid #ffffff12;border-radius:5px;color:#9999a2;font-size:9px;letter-spacing:.08em}
        .cc-code-editor{position:relative;display:flex;flex:1;min-height:130px;overflow:hidden;background:#1e1e1e}
        .cc-line-numbers{width:57px;flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:0;padding:17px 15px 15px 0;overflow:hidden;border-right:1px solid #ffffff08;color:#666670;font:12px/23px ui-monospace,SFMono-Regular,monospace;user-select:none}
        .cc-highlight-layer,.cc-code-input{position:absolute;inset:0 0 0 57px;width:calc(100% - 57px);height:100%;margin:0;padding:17px 19px;border:0;white-space:pre;tab-size:2;overflow:auto;font:12px/23px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0}
        .cc-highlight-layer{pointer-events:none;color:#d7d7dd}.cc-code-input{resize:none;outline:none;background:transparent;color:transparent;-webkit-text-fill-color:transparent;caret-color:#f5f5f5;z-index:2}.cc-code-input::selection{background:#586b9a66;-webkit-text-fill-color:transparent}
        .cc-highlight-layer .comment{color:#849081;font-style:italic}.cc-highlight-layer .string{color:#cdb58c}.cc-highlight-layer .number{color:#b8a4dd}.cc-highlight-layer .keyword{color:#c7a0e4}.cc-highlight-layer .tag{color:#e69a83}.cc-highlight-layer .punctuation{color:#92929d}.cc-highlight-layer .plain{color:#d7d7dd}
        .cc-problems{height:126px;flex:0 0 126px;border-top:1px solid #ffffff10;background:#181818}.cc-problems-heading{height:39px;display:flex;align-items:center;gap:9px;padding:0 17px;border-bottom:1px solid #ffffff0a;color:#c5c5cc;font-size:10px;letter-spacing:.1em}.cc-problems-heading span{padding:1px 6px;border-radius:10px;background:#ffffff0d;color:#aeb1bb;font-size:9px}.cc-problems-heading button{margin-left:auto;border:0;background:transparent;color:#85858d;font-size:17px}.cc-problems-empty{display:flex;align-items:center;gap:11px;padding:20px;color:#75b58b}.cc-problems-empty>span{width:25px;height:25px;display:grid;place-items:center;border-radius:50%;background:#24372d;font-size:14px}.cc-problems-empty strong{display:block;color:#d5d7de;font-size:11px;font-weight:600}.cc-problems-empty small{display:block;margin-top:3px;color:#85858d;font-size:10px}
        .cc-terminal{height:142px;flex:0 0 142px;border-top:1px solid #ffffff10;background:#202022}.cc-terminal-heading{height:39px;display:flex;align-items:center;gap:12px;padding:0 17px;border-bottom:1px solid #ffffff0a;color:#c5c5cc;font-size:10px;letter-spacing:.1em}.cc-terminal-heading span{font-size:10px;letter-spacing:0;color:#777780}.cc-terminal-heading button{margin-left:auto;border:0;background:transparent;color:#85858d;font-size:17px}.cc-terminal-body{display:flex;align-items:flex-start;gap:12px;padding:19px 17px}.cc-terminal-prompt{color:#d7837e;font-size:19px;line-height:1}.cc-terminal-body strong{display:block;color:#d5d5dc;font-size:11px;font-weight:600}.cc-terminal-body small{display:block;max-width:460px;margin-top:5px;color:#85858d;font-size:10px;line-height:1.6}
        .cc-preview{width:39%;min-width:280px;display:flex;flex-direction:column;overflow:hidden;border:1px solid #ffffff0e;border-radius:13px;background:#252528;box-shadow:0 12px 35px #00000012}.cc-preview-toolbar{height:46px;flex:none;display:flex;align-items:center;gap:12px;padding:0 14px;border-bottom:1px solid var(--line);color:#b9bbc4;font-size:11px}.cc-preview-label{display:flex;align-items:center;gap:8px}.cc-preview-label i{width:7px;height:7px;border-radius:50%;background:#75b68c}.cc-preview-url{flex:1;padding:6px 10px;border:1px solid #ffffff0d;border-radius:7px;background:#202022;color:#85858d;text-align:center;font-size:10px}.cc-preview-toolbar button{border:0;background:transparent;color:#85858d;font-size:17px}.cc-preview iframe{width:100%;height:100%;flex:1;border:0;background:#101010}
        .cc-assistant{grid-column:2;grid-row:2;width:auto;min-width:0;display:flex;flex-direction:column;overflow:hidden;border:1px solid #ffffff0e;border-radius:13px;background:#252528;box-shadow:0 12px 35px #00000012}
        .cc-assistant-heading{height:48px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 16px;border-bottom:1px solid var(--line)}.cc-assistant-heading>div{display:flex;align-items:center;gap:9px}.cc-assistant-heading>div span{color:#e17b75;font-size:17px}.cc-assistant-heading strong{font-size:11px;font-weight:600}.cc-assistant-heading button{border:0;background:transparent;color:#85858d;font-size:17px}
        .cc-assistant-body{flex:1;display:flex;flex-direction:column;align-items:flex-start;padding:25px 18px;overflow:auto}.cc-ai-orb{width:43px;height:43px;display:grid;place-items:center;margin-bottom:19px;border:1px solid #ffffff17;border-radius:13px;background:linear-gradient(145deg,#3a292a,#292629);color:#edaaa5;font-size:22px;box-shadow:0 8px 22px #0002}.cc-assistant-body h2{margin:0 0 8px;font-size:15px;font-weight:600;letter-spacing:-.025em}.cc-assistant-body p{margin:0;color:#96969f;font-size:11px;line-height:1.75}
        .cc-suggestion{width:100%;display:flex;justify-content:space-between;gap:8px;margin-top:11px;padding:12px 13px;border:1px solid #ffffff10;border-radius:9px;background:#2a2a2e;color:#c8c8cf;font-size:10px;cursor:pointer;transition:border .16s,background .16s}.cc-suggestion:hover{border-color:#ffffff25;background:#303034}.cc-suggestion span{color:#d7837e}
        .cc-ai-input{position:relative;margin:13px;padding:11px;border:1px solid #ffffff18;border-radius:11px;background:#202022;box-shadow:0 5px 18px #0002}.cc-ai-input:focus-within{border-color:#ffffff30}.cc-ai-input textarea{width:100%;resize:none;border:0;outline:0;background:transparent;color:#eee;font-size:11px;line-height:1.6}.cc-ai-input textarea::placeholder{color:#777780}.cc-ai-input button{width:29px;height:29px;display:grid;place-items:center;margin-left:auto;border:0;border-radius:8px;background:#b41f1f;color:#fff;font-size:18px}.cc-ai-input button:disabled{opacity:.4}.cc-ai-notice{margin:0 13px 13px;color:#d8a09d;font-size:10px;line-height:1.5}
        .cc-statusbar{position:absolute;bottom:0;left:0;right:0;height:29px;display:flex;align-items:center;gap:19px;padding:0 16px;background:#1b1b1e;border-top:1px solid var(--line);color:#92929b;font-size:10px}.cc-statusbar span:first-child{margin-right:auto;color:#e4e4e8;font-weight:600}.cc-status-brand b{margin-right:7px;color:#df7771;font-size:13px}
        @media(max-width:1280px){.cc-preview{display:none}.cc-main{grid-template-columns:minmax(0,1fr) 285px}}
        @media(max-width:980px){.cc-explorer{width:215px;flex-basis:215px}.cc-main{grid-template-columns:minmax(0,1fr) 265px}.cc-workarea{padding:10px;gap:10px}}
        @media(max-width:720px){.cc-window-controls{display:none}.cc-title-left{gap:8px}.cc-brand-lockup{padding-left:8px}.cc-explorer{width:180px;flex-basis:180px}.cc-main{grid-template-columns:minmax(0,1fr)}.cc-assistant{display:none}.cc-save-status{display:none}.cc-titlebar{padding:0 14px}.cc-breadcrumb{gap:7px}}
        @media(max-width:480px){.cc-activity{width:48px;flex-basis:48px}.cc-activity>button,.cc-activity-bottom button,.cc-activity-bottom a{width:37px;height:39px}.cc-explorer{width:137px;flex-basis:137px}.cc-explorer-heading{padding:0 10px}.cc-file-list button{padding:0 6px;gap:6px;font-size:10px}.cc-project-name{font-size:9px;padding-left:9px}.cc-open-list{display:none}.cc-title-actions button{padding:7px 9px;font-size:0}.cc-title-actions button span{display:none}.cc-workarea{padding:6px;gap:6px}.cc-tabs>button:not(.cc-icon-button){min-width:104px}.cc-statusbar{gap:8px;font-size:9px}.cc-statusbar span:nth-child(2){display:none}.cc-highlight-layer,.cc-code-input{font-size:11px;padding-left:12px}}
      `}</style>
    </div>
  );
}
