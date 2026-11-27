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
    <span class="eyebrow">MADE WITH CLYRION CODE</span>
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

export default function CodeWorkspace() {
  const [files, setFiles] = useState(starterFiles);
  const [activeFile, setActiveFile] = useState("index.html");
  const [openFiles, setOpenFiles] = useState(["index.html", "style.css"]);
  const [showTerminal, setShowTerminal] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const [showAssistant, setShowAssistant] = useState(true);
  const [assistantPrompt, setAssistantPrompt] = useState("");
  const [assistantNotice, setAssistantNotice] = useState("");
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalLines, setTerminalLines] = useState(["Clyrion Code Terminal", "Frontend preview mode · command execution is not connected yet.", ""]);
  const [activePanel, setActivePanel] = useState<"files" | "search" | "extensions">("files");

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

  const submitTerminal = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const command = terminalInput.trim();
    if (!command) return;
    setTerminalLines((previous) => [...previous, `$ ${command}`, "Terminal execution is not enabled in this frontend preview.", ""]);
    setTerminalInput("");
  };

  const askAssistant = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!assistantPrompt.trim()) return;
    setAssistantNotice("The Clyrion AI coding connection will be added in the next integration stage. Your prompt is ready to connect.");
  };

  return (
    <div className="cc-shell">
      <aside className="cc-activity" aria-label="Activity bar">
        <Link href="/workspace" className="cc-mark" title="Back to Clyrion workspace"><img src="/clyrion-mark-red.svg" alt="Clyrion" /></Link>
        <button className={activePanel === "files" ? "selected" : ""} onClick={() => setActivePanel("files")} title="Explorer" aria-label="Explorer">▤</button>
        <button className={activePanel === "search" ? "selected" : ""} onClick={() => setActivePanel("search")} title="Search" aria-label="Search">⌕</button>
        <button className={activePanel === "extensions" ? "selected" : ""} onClick={() => setActivePanel("extensions")} title="Extensions" aria-label="Extensions">▦</button>
        <div className="cc-activity-bottom"><Link href="/workspace" title="Clyrion workspace">⌂</Link><button title="Settings" aria-label="Settings">⚙</button></div>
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
        </> : <div className="cc-empty-panel">{activePanel === "search" ? "Search across project files" : "Extensions will be available when the runtime is connected."}</div>}
      </aside>

      <main className="cc-main">
        <header className="cc-titlebar">
          <div className="cc-breadcrumb"><Link href="/workspace">Clyrion</Link><span>/</span><strong>Code</strong><span>/</span><span>clyrion-starter</span></div>
          <div className="cc-title-actions"><span className="cc-save-status"><i /> All changes saved locally</span><button onClick={() => setShowAssistant((value) => !value)} className={showAssistant ? "on" : ""}>✧ <span>AI Assistant</span></button></div>
        </header>

        <div className="cc-workarea">
          <section className="cc-editor-column">
            <div className="cc-tabs">
              {openFiles.map((name) => <button key={name} onClick={() => setActiveFile(name)} className={activeFile === name ? "active" : ""}>{fileIcon(name)} <span>{name}</span><i onClick={(event) => { event.stopPropagation(); setOpenFiles((previous) => previous.filter((item) => item !== name)); if (activeFile === name) setActiveFile(files.find((file) => file.name !== name)?.name ?? "index.html"); }}>×</i></button>)}
              <div className="cc-tabs-spacer" />
              <button className="cc-icon-button" onClick={() => setShowPreview((value) => !value)} title="Toggle preview">▣</button>
              <button className="cc-icon-button" onClick={() => setShowTerminal((value) => !value)} title="Toggle terminal">⌄</button>
            </div>

            <div className="cc-editor-heading"><span>{currentFile.name}</span><span>{currentFile.language.toUpperCase()}</span></div>
            <div className="cc-code-editor">
              <div className="cc-line-numbers" aria-hidden="true">{currentFile.content.split("\n").map((_, index) => <span key={index}>{index + 1}</span>)}</div>
              <textarea spellCheck={false} aria-label={`Edit ${currentFile.name}`} value={currentFile.content} onChange={(event) => updateCurrentFile(event.target.value)} />
            </div>

            {showTerminal && <section className="cc-terminal">
              <div className="cc-terminal-tabs"><strong>TERMINAL</strong><span>OUTPUT</span><span>PROBLEMS</span><button onClick={() => setShowTerminal(false)} title="Close terminal">×</button></div>
              <div className="cc-terminal-content">{terminalLines.map((line, index) => <div key={index}>{line || "\u00a0"}</div>)}</div>
              <form onSubmit={submitTerminal}><span>$</span><input value={terminalInput} onChange={(event) => setTerminalInput(event.target.value)} placeholder="Terminal is in preview mode" aria-label="Terminal command" /><button type="submit">Run</button></form>
            </section>}
          </section>

          {showPreview && <section className="cc-preview">
            <div className="cc-preview-toolbar"><span>◉ &nbsp; Preview</span><span className="cc-preview-url">localhost:3000</span><button onClick={() => setShowPreview(false)} title="Close preview">×</button></div>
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

      <footer className="cc-statusbar"><span>◇ &nbsp; Clyrion Code</span><span>Frontend workspace</span><span>UTF-8</span><span>Ln {currentFile.content.split("\n").length}, Col 1</span><span>Ready</span></footer>

      <style jsx global>{`
        html,body{margin:0;background:#171717;color:#e8e8e8}
        .cc-shell{--cc-bg:#171717;--cc-panel:#1e1e1e;--cc-line:#303030;--cc-muted:#858585;--cc-red:#b41f1f;position:fixed;inset:0;display:flex;overflow:hidden;background:var(--cc-bg);color:#e8e8e8;font:13px/1.5 "DM Sans",Inter,system-ui,sans-serif}
        .cc-shell *{box-sizing:border-box}
        .cc-shell button,.cc-shell input,.cc-shell textarea{font:inherit}
        .cc-shell button{color:inherit;cursor:pointer}
        .cc-activity{width:48px;flex:0 0 48px;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 0;background:#181818;border-right:1px solid #292929}
        .cc-mark{width:30px;height:34px;display:grid;place-items:center;margin-bottom:12px}.cc-mark img{width:24px;height:24px;object-fit:contain}
        .cc-activity>button,.cc-activity-bottom button,.cc-activity-bottom a{width:42px;height:42px;display:grid;place-items:center;border:0;border-left:2px solid transparent;background:transparent;color:#858585;font-size:23px;text-decoration:none}
        .cc-activity>button.selected{border-left-color:#d5d5d5;color:#f4f4f4}.cc-activity>button:hover,.cc-activity-bottom button:hover,.cc-activity-bottom a:hover{color:#fff}
        .cc-activity-bottom{margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:6px}
        .cc-explorer{width:218px;flex:0 0 218px;display:flex;flex-direction:column;background:#1b1b1b;border-right:1px solid #303030;min-width:0}
        .cc-explorer-heading{height:43px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;color:#aaa;font-size:11px;letter-spacing:.1em}
        .cc-explorer-heading button,.cc-tabs button,.cc-terminal-tabs button,.cc-preview-toolbar button,.cc-assistant-heading button{border:0;background:transparent;color:#999;font-size:18px}
        .cc-project-name{height:34px;padding:7px 12px;border-top:1px solid #292929;border-bottom:1px solid #292929;font-size:11px;font-weight:700;letter-spacing:.04em}
        .cc-file-list{padding:7px 0}.cc-file-list button{width:100%;height:31px;display:flex;align-items:center;gap:9px;padding:0 16px;border:0;background:transparent;text-align:left;color:#bcbcbc;font-size:12px}.cc-file-list button:hover,.cc-file-list button.active{background:#292929;color:#fff}
        .cc-file-icon{width:17px;color:#e6bd65;font-size:13px;text-align:center}.cc-file-icon.css{color:#75a9ed}.cc-file-icon.javascript{color:#e8d36a}
        .cc-explorer-foot{display:flex;justify-content:space-between;margin-top:16px;padding:10px 13px;border-top:1px solid #292929;color:#aaa;font-size:10px;letter-spacing:.08em}
        .cc-open-list button{display:block;width:100%;padding:5px 14px;border:0;background:transparent;text-align:left;color:#888;font-size:11px}
        .cc-empty-panel{padding:18px;color:#777;font-size:12px}
        .cc-main{display:flex;flex:1;min-width:0;min-height:0;flex-direction:column;padding-bottom:24px}
        .cc-titlebar{height:43px;flex:0 0 43px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;border-bottom:1px solid #2b2b2b;background:#1d1d1d}
        .cc-breadcrumb,.cc-title-actions{display:flex;align-items:center;gap:10px;color:#888;font-size:11px}.cc-breadcrumb a{color:#aaa;text-decoration:none}.cc-breadcrumb strong{color:#eee;font-weight:600}
        .cc-title-actions button{padding:6px 10px;border:1px solid #3a3a3a;border-radius:6px;background:#252525;font-size:11px}.cc-title-actions button.on{border-color:#693333;color:#f0b2ae}
        .cc-save-status{display:flex;align-items:center;gap:6px}.cc-save-status i{width:6px;height:6px;border-radius:50%;background:#6fa47b}
        .cc-workarea{display:flex;flex:1;min-height:0;min-width:0}
        .cc-editor-column{display:flex;flex:1;flex-direction:column;min-width:0;min-height:0}
        .cc-tabs{height:39px;flex:0 0 39px;display:flex;align-items:stretch;overflow-x:auto;background:#1b1b1b;border-bottom:1px solid #303030}
        .cc-tabs>button:not(.cc-icon-button){min-width:112px;display:flex;align-items:center;gap:8px;padding:0 12px;border:0;border-right:1px solid #303030;border-top:1px solid transparent;background:#202020;color:#999;font-size:11px}
        .cc-tabs>button.active{border-top:1px solid #b41f1f;background:#252525;color:#f1f1f1}.cc-tabs>button i{margin-left:auto;font-style:normal;font-size:15px}
        .cc-tabs-spacer{flex:1}.cc-tabs .cc-icon-button{width:36px;flex:none}
        .cc-editor-heading{height:30px;display:flex;align-items:center;justify-content:space-between;padding:0 14px;color:#858585;font-size:10px}
        .cc-code-editor{display:flex;flex:1;min-height:130px;overflow:hidden;background:#202020}
        .cc-line-numbers{width:44px;flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:0;padding:12px 10px 12px 0;overflow:hidden;color:#666;font:12px/21px ui-monospace,SFMono-Regular,monospace}
        .cc-code-editor textarea{flex:1;min-width:0;resize:none;overflow:auto;padding:12px 14px;border:0;outline:none;background:transparent;color:#d6d6d6;tab-size:2;white-space:pre;font:12px/21px ui-monospace,SFMono-Regular,monospace}
        .cc-terminal{height:190px;flex:0 0 190px;display:flex;flex-direction:column;border-top:1px solid #383838;background:#191919}
        .cc-terminal-tabs{height:34px;flex:none;display:flex;align-items:center;gap:22px;padding:0 14px;border-bottom:1px solid #292929;color:#888;font-size:10px;letter-spacing:.08em}.cc-terminal-tabs strong{color:#eee}.cc-terminal-tabs button{margin-left:auto}
        .cc-terminal-content{flex:1;overflow:auto;padding:9px 14px;color:#a7a7a7;font:11px/1.7 ui-monospace,monospace}
        .cc-terminal form{height:35px;display:flex;align-items:center;gap:9px;padding:0 14px;border-top:1px solid #292929;color:#b7b7b7}.cc-terminal input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:#eee;font:11px ui-monospace,monospace}.cc-terminal form button{padding:3px 10px;border:1px solid #393939;border-radius:5px;background:#242424;color:#aaa;font-size:10px}
        .cc-preview{width:36%;min-width:250px;display:flex;flex-direction:column;border-left:1px solid #303030;background:#202020}.cc-preview-toolbar{height:39px;flex:none;display:flex;align-items:center;gap:12px;padding:0 12px;border-bottom:1px solid #303030;color:#aaa;font-size:11px}.cc-preview-url{flex:1;padding:4px 10px;border-radius:5px;background:#292929;color:#777;text-align:center}.cc-preview-toolbar button{font-size:17px}.cc-preview iframe{width:100%;height:100%;flex:1;border:0;background:#101010}
        .cc-assistant{width:286px;flex:0 0 286px;display:flex;flex-direction:column;border-left:1px solid #303030;background:#1b1b1b}
        .cc-assistant-heading{height:43px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 14px;border-bottom:1px solid #303030}.cc-assistant-heading>div{display:flex;align-items:center;gap:8px}.cc-assistant-heading>div span{color:#e45b55;font-size:19px}.cc-assistant-heading strong{font-size:12px;font-weight:600}
        .cc-assistant-body{flex:1;display:flex;flex-direction:column;align-items:flex-start;padding:22px 16px;overflow:auto}.cc-ai-orb{width:38px;height:38px;display:grid;place-items:center;margin-bottom:18px;border:1px solid #68302e;border-radius:12px;background:#301d1d;color:#ef7770;font-size:22px}.cc-assistant-body h2{margin:0 0 8px;font-size:15px;font-weight:600}.cc-assistant-body p{margin:0;color:#8f8f8f;font-size:11px;line-height:1.7}
        .cc-suggestion{width:100%;display:flex;justify-content:space-between;gap:8px;margin-top:12px;padding:10px;border:1px solid #333;border-radius:8px;color:#bcbcbc;font-size:10px;cursor:pointer}.cc-suggestion:hover{border-color:#65403e;background:#242020}
        .cc-ai-input{position:relative;margin:12px;padding:9px;border:1px solid #3a3a3a;border-radius:10px;background:#222}.cc-ai-input textarea{width:100%;resize:none;border:0;outline:0;background:transparent;color:#eee;font-size:11px}.cc-ai-input button{width:27px;height:27px;display:grid;place-items:center;margin-left:auto;border:0;border-radius:7px;background:#b41f1f;color:#fff;font-size:18px}.cc-ai-input button:disabled{opacity:.4}
        .cc-ai-notice{margin:0 12px 12px;color:#d8a09d;font-size:10px;line-height:1.5}
        .cc-statusbar{position:absolute;bottom:0;left:0;right:0;height:24px;display:flex;align-items:center;gap:18px;padding:0 12px;background:#8e2525;color:#fff;font-size:10px}.cc-statusbar span:first-child{margin-right:auto;font-weight:600}
        @media(max-width:1050px){.cc-preview{display:none}.cc-assistant{width:260px;flex-basis:260px}}
        @media(max-width:760px){.cc-explorer{width:174px;flex-basis:174px}.cc-assistant{display:none}.cc-save-status{display:none}.cc-titlebar{padding:0 9px}.cc-breadcrumb{gap:6px}}
        @media(max-width:560px){.cc-activity{width:40px;flex-basis:40px}.cc-activity>button,.cc-activity-bottom button,.cc-activity-bottom a{width:36px;height:38px}.cc-explorer{width:124px;flex-basis:124px}.cc-explorer-heading{padding:0 8px}.cc-file-list button{padding:0 8px;font-size:10px}.cc-project-name{font-size:9px;padding-left:7px}.cc-open-list{display:none}.cc-title-actions button{font-size:0}.cc-title-actions button span{display:none}.cc-terminal{height:150px;flex-basis:150px}.cc-statusbar{gap:8px;font-size:9px}.cc-statusbar span:nth-child(2){display:none}}
      `}</style>
    </div>
  );
}
