"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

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
function ClayIcon({ name }: { name: "explorer" | "search" | "extensions" | "settings" | "home" | "preview" | "problems" }) {
  const paths: Record<string, React.ReactNode> = {
    explorer: <><path d="M4 5.5h6l1.7 2H20v11H4z"/><path d="M4 9h16"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.2"/><path d="m15.4 15.4 4.2 4.2"/></>,
    extensions: <><rect x="4" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4"/><path d="M16.7 13.5v6.5M13.5 16.7H20"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.2 13.5 1.1.8-1.2 2.1-1.3-.5a7.7 7.7 0 0 1-1.7 1l-.2 1.4h-2.4l-.3-1.4a7.7 7.7 0 0 1-1.7-1l-1.3.5L9 14.3l1.1-.8a7 7 0 0 1 0-2.1L9 10.6l1.2-2.1 1.3.5a7.7 7.7 0 0 1 1.7-1l.3-1.4h2.4l.2 1.4a7.7 7.7 0 0 1 1.7 1l1.3-.5 1.2 2.1-1.1.8a7 7 0 0 1 0 2.1Z"/></>,
    home: <><path d="m3.5 10 8.5-7 8.5 7"/><path d="M5.5 9v11h13V9M9.5 20v-6h5v6"/></>,
    preview: <><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 8.5h17M7 6.5h.01M10 6.5h.01"/></>,
    problems: <><path d="M12 3.5 21 20H3z"/><path d="M12 9v5M12 17.2h.01"/></>,
  };
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function CodeWorkspace() {
  const [files, setFiles] = useState(starterFiles);
  const [activeFile, setActiveFile] = useState("index.html");
  const [openFiles, setOpenFiles] = useState(["index.html", "style.css"]);
  const [showProblems, setShowProblems] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [showAssistant, setShowAssistant] = useState(true);
  const [assistantPrompt, setAssistantPrompt] = useState("");
  const [assistantNotice, setAssistantNotice] = useState("");
  const [activePanel, setActivePanel] = useState<"files" | "search" | "extensions">("files");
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
          <div className="cc-breadcrumb"><Link href="/workspace">Clyrion</Link><span>/</span><strong>Clay Code</strong><span>/</span><span>clyrion-starter</span></div>
          <div className="cc-title-actions"><span className="cc-save-status"><i /> Saved locally</span><button onClick={() => setShowAssistant((value) => !value)} className={showAssistant ? "on" : ""}><span className="cc-ai-spark">✦</span> <span>AI Assistant</span></button></div>
        </header>

        <div className="cc-workarea">
          <section className="cc-editor-column">
            <div className="cc-tabs">
              {openFiles.map((name) => <button key={name} onClick={() => setActiveFile(name)} className={activeFile === name ? "active" : ""}><span className={`cc-tab-icon ${files.find((file) => file.name === name)?.language ?? "text"}`}>{fileIcon(name)}</span> <span>{name}</span><i onClick={(event) => { event.stopPropagation(); setOpenFiles((previous) => previous.filter((item) => item !== name)); if (activeFile === name) setActiveFile(files.find((file) => file.name !== name)?.name ?? "index.html"); }}>×</i></button>)}
              <div className="cc-tabs-spacer" />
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
              <div className="cc-problems-heading"><strong>PROBLEMS</strong><span>0</span><button onClick={() => setShowProblems(false)} aria-label="Close problems">×</button></div>
              <div className="cc-problems-empty"><span>✓</span><div><strong>No problems detected</strong><small>There are no reported issues in this local preview.</small></div></div>
            </section>}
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
        html,body{margin:0;min-height:100%;background:#171719;color:#e8e8ec}
        .cc-shell{--bg:#171719;--panel:#1d1e22;--panel2:#222329;--line:#303139;--muted:#858792;--text:#e8e8ec;--red:#b41f1f;position:fixed;inset:0;display:flex;overflow:hidden;background:var(--bg);color:var(--text);font:13px/1.5 Inter,"DM Sans",system-ui,sans-serif}
        .cc-shell *{box-sizing:border-box}.cc-shell button,.cc-shell input,.cc-shell textarea{font:inherit}.cc-shell button{color:inherit;cursor:pointer}
        .cc-activity{width:54px;flex:0 0 54px;display:flex;flex-direction:column;align-items:center;gap:9px;padding:13px 0;background:#191a1e;border-right:1px solid #2b2c33}
        .cc-mark{width:34px;height:38px;display:grid;place-items:center;margin-bottom:13px}.cc-mark img{width:25px;height:25px;object-fit:contain}
        .cc-activity>button,.cc-activity-bottom button,.cc-activity-bottom a{width:40px;height:40px;display:grid;place-items:center;border:0;border-radius:10px;background:transparent;color:#777b87;font-size:20px;text-decoration:none;transition:background .16s,color .16s}
        .cc-activity>button.selected{background:#2a2b32;color:#f5f5f7;box-shadow:inset 2px 0 #d45a55}.cc-activity>button:hover,.cc-activity-bottom button:hover,.cc-activity-bottom a:hover{background:#292a31;color:#fff}
        .cc-activity-bottom{margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:7px}
        .cc-explorer{width:232px;flex:0 0 232px;display:flex;flex-direction:column;background:#1b1c20;border-right:1px solid var(--line);min-width:0}
        .cc-explorer-heading{height:50px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;color:#a4a6b0;font-size:10px;font-weight:700;letter-spacing:.13em}
        .cc-explorer-heading button{width:27px;height:27px;border:0;border-radius:7px;background:transparent;color:#a9abb5;font-size:20px}.cc-explorer-heading button:hover{background:#303139;color:white}
        .cc-project-name{height:39px;padding:10px 14px;border-top:1px solid #292a31;border-bottom:1px solid #292a31;color:#d4d5db;font-size:11px;font-weight:700;letter-spacing:.08em}
        .cc-file-list{padding:8px 8px}.cc-file-list button{width:100%;height:34px;display:flex;align-items:center;gap:10px;padding:0 10px;border:0;border-radius:7px;background:transparent;text-align:left;color:#b7b9c2;font-size:12px}.cc-file-list button:hover{background:#27282f;color:#fff}.cc-file-list button.active{background:#303139;color:#fff}
        .cc-file-icon,.cc-tab-icon{width:19px;height:19px;display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:5px;font-size:10px;font-weight:800;letter-spacing:-.04em}
        .cc-file-icon.html,.cc-tab-icon.html{color:#f08a61;background:#422a25}.cc-file-icon.css,.cc-tab-icon.css{color:#70aaff;background:#25364d}.cc-file-icon.javascript,.cc-tab-icon.javascript{color:#e8d36a;background:#403b24}.cc-file-icon.typescript,.cc-tab-icon.typescript{color:#7cb5f4;background:#26374b}
        .cc-explorer-foot{display:flex;justify-content:space-between;margin-top:18px;padding:12px 16px;border-top:1px solid #292a31;color:#858894;font-size:10px;font-weight:700;letter-spacing:.12em}
        .cc-open-list button{display:block;width:100%;padding:7px 17px;border:0;background:transparent;text-align:left;color:#888b96;font-size:11px}.cc-open-list button:hover{color:#eee}
        .cc-empty-panel{padding:18px;color:#858894;font-size:12px;line-height:1.7}
        .cc-main{display:flex;flex:1;min-width:0;min-height:0;flex-direction:column;padding-bottom:27px}
        .cc-titlebar{height:50px;flex:0 0 50px;display:flex;align-items:center;justify-content:space-between;padding:0 18px;border-bottom:1px solid var(--line);background:#1d1e22}
        .cc-breadcrumb,.cc-title-actions{display:flex;align-items:center;gap:11px;color:#777b86;font-size:11px}.cc-breadcrumb a{color:#a9abb4;text-decoration:none}.cc-breadcrumb strong{color:#f0f0f3;font-weight:600}
        .cc-title-actions button{display:flex;align-items:center;gap:7px;padding:7px 11px;border:1px solid #3a3b44;border-radius:8px;background:#292a30;color:#d9dae0;font-size:11px}.cc-title-actions button.on{border-color:#65403f;background:#302426;color:#f1b3ae}.cc-ai-spark{color:#ed7770;font-size:16px}
        .cc-save-status{display:flex;align-items:center;gap:7px;color:#999ca6}.cc-save-status i{width:6px;height:6px;border-radius:50%;background:#70b58a;box-shadow:0 0 0 3px #70b58a18}
        .cc-workarea{display:flex;flex:1;min-height:0;min-width:0;padding:13px;gap:12px;background:#171719}
        .cc-editor-column{display:flex;flex:1;flex-direction:column;min-width:0;min-height:0;overflow:hidden;border:1px solid #303139;border-radius:11px;background:#1d1e22}
        .cc-tabs{height:43px;flex:0 0 43px;display:flex;align-items:stretch;overflow-x:auto;background:#202126;border-bottom:1px solid #303139}
        .cc-tabs>button:not(.cc-icon-button){min-width:122px;display:flex;align-items:center;gap:8px;padding:0 13px;border:0;border-right:1px solid #303139;border-top:2px solid transparent;background:transparent;color:#9699a4;font-size:11px}.cc-tabs>button.active{border-top-color:#c34a45;background:#292a30;color:#f2f2f5}.cc-tabs>button i{margin-left:auto;font-style:normal;font-size:15px;color:#777}
        .cc-tabs-spacer{flex:1}.cc-tabs .cc-icon-button{width:38px;flex:none;border:0;background:transparent;color:#858894;font-size:14px}.cc-tabs .cc-icon-button:hover,.cc-tabs .cc-icon-button.selected{color:#f1aaa5}
        .cc-editor-heading{height:34px;display:flex;align-items:center;justify-content:space-between;padding:0 17px;color:#858894;font-size:10px}.cc-editor-heading span:last-child{padding:3px 7px;border:1px solid #363740;border-radius:5px;color:#9b9eaa;font-size:9px;letter-spacing:.08em}
        .cc-code-editor{position:relative;display:flex;flex:1;min-height:130px;overflow:hidden;background:#1d1e22}
        .cc-line-numbers{width:52px;flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:0;padding:15px 13px 15px 0;overflow:hidden;border-right:1px solid #292a31;color:#666a76;font:12px/22px ui-monospace,SFMono-Regular,monospace;user-select:none}
        .cc-highlight-layer,.cc-code-input{position:absolute;inset:0 0 0 52px;width:calc(100% - 52px);height:100%;margin:0;padding:15px 17px;border:0;white-space:pre;tab-size:2;overflow:auto;font:12px/22px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0}
        .cc-highlight-layer{pointer-events:none;color:#d5d7df}.cc-code-input{resize:none;outline:none;background:transparent;color:transparent;-webkit-text-fill-color:transparent;caret-color:#f2f2f4;z-index:2}.cc-code-input::selection{background:#586b9a66;-webkit-text-fill-color:transparent}
        .cc-highlight-layer .comment{color:#737f72;font-style:italic}.cc-highlight-layer .string{color:#c7a879}.cc-highlight-layer .number{color:#b6a0dc}.cc-highlight-layer .keyword{color:#c792ea}.cc-highlight-layer .tag{color:#e58b75}.cc-highlight-layer .punctuation{color:#858b99}.cc-highlight-layer .plain{color:#d5d7df}
        .cc-problems{height:148px;flex:0 0 148px;border-top:1px solid #34353d;background:#1a1b1f}.cc-problems-heading{height:37px;display:flex;align-items:center;gap:9px;padding:0 15px;border-bottom:1px solid #2b2c33;color:#c5c7cf;font-size:10px;letter-spacing:.1em}.cc-problems-heading span{padding:1px 6px;border-radius:10px;background:#2c2d34;color:#aeb1bb;font-size:9px}.cc-problems-heading button{margin-left:auto;border:0;background:transparent;color:#858894;font-size:17px}.cc-problems-empty{display:flex;align-items:center;gap:11px;padding:20px;color:#75b58b}.cc-problems-empty>span{width:25px;height:25px;display:grid;place-items:center;border-radius:50%;background:#24372d;font-size:14px}.cc-problems-empty strong{display:block;color:#d5d7de;font-size:11px;font-weight:600}.cc-problems-empty small{display:block;margin-top:3px;color:#858894;font-size:10px}
        .cc-preview{width:39%;min-width:280px;display:flex;flex-direction:column;overflow:hidden;border:1px solid #303139;border-radius:11px;background:#202126}.cc-preview-toolbar{height:43px;flex:none;display:flex;align-items:center;gap:12px;padding:0 13px;border-bottom:1px solid #303139;color:#b9bbc4;font-size:11px}.cc-preview-label{display:flex;align-items:center;gap:8px}.cc-preview-label i{width:7px;height:7px;border-radius:50%;background:#75b68c}.cc-preview-url{flex:1;padding:5px 10px;border:1px solid #34353d;border-radius:6px;background:#191a1e;color:#858894;text-align:center;font-size:10px}.cc-preview-toolbar button{border:0;background:transparent;color:#858894;font-size:17px}.cc-preview iframe{width:100%;height:100%;flex:1;border:0;background:#101010}
        .cc-assistant{width:304px;flex:0 0 304px;display:flex;flex-direction:column;overflow:hidden;border:1px solid #303139;border-radius:11px;background:#1d1e22}
        .cc-assistant-heading{height:45px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 15px;border-bottom:1px solid #303139}.cc-assistant-heading>div{display:flex;align-items:center;gap:9px}.cc-assistant-heading>div span{color:#ef7770;font-size:18px}.cc-assistant-heading strong{font-size:11px;font-weight:650}.cc-assistant-heading button{border:0;background:transparent;color:#858894;font-size:17px}
        .cc-assistant-body{flex:1;display:flex;flex-direction:column;align-items:flex-start;padding:22px 16px;overflow:auto}.cc-ai-orb{width:40px;height:40px;display:grid;place-items:center;margin-bottom:17px;border:1px solid #633b3a;border-radius:12px;background:linear-gradient(145deg,#382425,#242126);color:#f08a83;font-size:22px;box-shadow:0 7px 25px #0003}.cc-assistant-body h2{margin:0 0 7px;font-size:14px;font-weight:650}.cc-assistant-body p{margin:0;color:#9295a0;font-size:11px;line-height:1.7}
        .cc-suggestion{width:100%;display:flex;justify-content:space-between;gap:8px;margin-top:11px;padding:11px 12px;border:1px solid #363740;border-radius:8px;background:#222329;color:#c3c5cd;font-size:10px;cursor:pointer;transition:border .15s,background .15s}.cc-suggestion:hover{border-color:#76504e;background:#292427}.cc-suggestion span{color:#d7837e}
        .cc-ai-input{position:relative;margin:12px;padding:10px;border:1px solid #41424b;border-radius:10px;background:#23242a;box-shadow:0 5px 18px #0002}.cc-ai-input textarea{width:100%;resize:none;border:0;outline:0;background:transparent;color:#eee;font-size:11px;line-height:1.6}.cc-ai-input textarea::placeholder{color:#777b87}.cc-ai-input button{width:28px;height:28px;display:grid;place-items:center;margin-left:auto;border:0;border-radius:8px;background:#b41f1f;color:#fff;font-size:18px}.cc-ai-input button:disabled{opacity:.4}.cc-ai-notice{margin:0 12px 12px;color:#d8a09d;font-size:10px;line-height:1.5}
        .cc-statusbar{position:absolute;bottom:0;left:0;right:0;height:27px;display:flex;align-items:center;gap:18px;padding:0 13px;background:#25262c;border-top:1px solid #34353d;color:#9b9eaa;font-size:10px}.cc-statusbar span:first-child{margin-right:auto;color:#e4e5e9;font-weight:600}.cc-status-brand b{margin-right:6px;color:#e16b65;font-size:13px}
        @media(max-width:1180px){.cc-preview{display:none}.cc-assistant{width:290px;flex-basis:290px}}
        @media(max-width:850px){.cc-explorer{width:190px;flex-basis:190px}.cc-assistant{width:260px;flex-basis:260px}.cc-workarea{padding:8px;gap:8px}}
        @media(max-width:680px){.cc-explorer{width:158px;flex-basis:158px}.cc-assistant{display:none}.cc-save-status{display:none}.cc-titlebar{padding:0 10px}.cc-breadcrumb{gap:6px}}
        @media(max-width:480px){.cc-activity{width:43px;flex-basis:43px}.cc-activity>button,.cc-activity-bottom button,.cc-activity-bottom a{width:35px;height:37px}.cc-explorer{width:125px;flex-basis:125px}.cc-explorer-heading{padding:0 8px}.cc-file-list button{padding:0 6px;gap:6px;font-size:10px}.cc-project-name{font-size:9px;padding-left:7px}.cc-open-list{display:none}.cc-title-actions button{padding:6px 8px;font-size:0}.cc-title-actions button span{display:none}.cc-workarea{padding:5px;gap:5px}.cc-tabs>button:not(.cc-icon-button){min-width:100px}.cc-statusbar{gap:8px;font-size:9px}.cc-statusbar span:nth-child(2){display:none}.cc-highlight-layer,.cc-code-input{font-size:11px;padding-left:11px}}
      `}</style>
    </div>
  );
}
