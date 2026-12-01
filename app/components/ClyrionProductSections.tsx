"use client";

import { useMemo, useState } from "react";
import { Search, Plus, Check, ChevronDown, MoreHorizontal, Settings2, ExternalLink, Sparkles, LayoutTemplate, Monitor, Tablet, Smartphone, Eye, Share2, Send, Paperclip, Mic, Video, Phone, Users, Hash, FolderKanban, FileText, Pin, Circle, SlidersHorizontal, WandSparkles, ArrowUpRight, Plug, ShieldCheck, Zap, Globe, Code2, Palette, X } from "lucide-react";

type ProductSection = "automation" | "models" | "design" | "team";

const appItems = [
  { name: "Gmail", detail: "Email and conversations", mark: "M", tint: "gmail", connected: true },
  { name: "Google Drive", detail: "Files and documents", mark: "△", tint: "drive", connected: true },
  { name: "Google Calendar", detail: "Meetings and schedule", mark: "31", tint: "calendar", connected: false },
  { name: "GitHub", detail: "Repositories and issues", mark: "◉", tint: "github", connected: false },
  { name: "Notion", detail: "Notes and team knowledge", mark: "N", tint: "notion", connected: true },
  { name: "Slack", detail: "Team conversations", mark: "✣", tint: "slack", connected: false },
];

const modelItems = [
  { name: "OpenAI", detail: "GPT-4.1, GPT-4o and more", tags: ["Coding", "Reasoning", "Fast"], context: "128K", mark: "◎", color: "openai" },
  { name: "Anthropic", detail: "Claude Sonnet and more", tags: ["Reasoning", "Creative", "Focused"], context: "200K", mark: "A", color: "anthropic" },
  { name: "Google", detail: "Gemini Flash and more", tags: ["Multimodal", "Fast", "Powerful"], context: "1M", mark: "G", color: "google" },
  { name: "Clyrion Model", detail: "Clyrion 0.1 · Open weights", tags: ["Local", "Open source", "Custom"], context: "32K", mark: "C", color: "clyrion" },
];

const channels = ["general", "product", "design", "engineering", "projects", "docs"];

export default function ClyrionProductSections({ section }: { section: ProductSection }) {
  const [appFilter, setAppFilter] = useState("All");
  const [appSearch, setAppSearch] = useState("");
  const [connected, setConnected] = useState<string[]>(appItems.filter((a) => a.connected).map((a) => a.name));
  const [defaultModel, setDefaultModel] = useState("Google");
  const [modelEnabled, setModelEnabled] = useState<string[]>(modelItems.map((m) => m.name));
  const [teamChannel, setTeamChannel] = useState("general");
  const [message, setMessage] = useState("");
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  const [designPrompt, setDesignPrompt] = useState("Create a refined landing page for a boutique riad in Marrakech.");
  const [designTab, setDesignTab] = useState("Generate");
  const [device, setDevice] = useState("Desktop");
  const [designName, setDesignName] = useState("Riad Luxe");
  const [showTeamInfo, setShowTeamInfo] = useState(true);

  const filteredApps = useMemo(() => appItems.filter((app) => {
    const matchesFilter = appFilter === "All" || (appFilter === "Connected" ? connected.includes(app.name) : appFilter === "Popular" ? ["Gmail", "Google Drive", "GitHub", "Slack"].includes(app.name) : true);
    return matchesFilter && (app.name + " " + app.detail).toLowerCase().includes(appSearch.toLowerCase());
  }), [appFilter, appSearch, connected]);

  const heading = {
    automation: ["CONNECTED APPS", "Connect your favorite apps and services", "Bring your tools together in one workspace."],
    models: ["MODEL LIBRARY", "Choose and manage your AI models", "Connect providers, select your defaults, and manage access."],
    design: ["CLY DESIGN", "Create and edit with AI", "Build polished, editable web and app designs in one workspace."],
    team: ["TEAM WORKSPACE", "Collaborate, share and build together", "A shared space for conversations, projects, files and meetings."],
  }[section];

  return (
    <section className={"clyrion-product clyrion-product-" + section}>
      <header className="cp-heading">
        <div><span className="cp-eyebrow">{heading[0]}</span><h1>{heading[1]}</h1><p>{heading[2]}</p></div>
        {section === "automation" && <button className="cp-primary"><Plus size={16}/> Add app</button>}
        {section === "models" && <button className="cp-primary"><Plus size={16}/> Add provider</button>}
        {section === "design" && <div className="cp-design-head-actions"><button className="cp-icon-btn" aria-label="Preview"><Eye size={16}/></button><button className="cp-secondary"><Share2 size={15}/> Share</button><button className="cp-primary"><ArrowUpRight size={15}/> Publish</button></div>}
        {section === "team" && <div className="cp-team-head-actions"><button className="cp-secondary"><Users size={15}/> Invite</button><button className="cp-primary"><Video size={15}/> Start call</button></div>}
      </header>

      {section === "automation" && <div className="cp-apps">
        <div className="cp-toolbar"><div className="cp-tabs">{["All", "Connected", "Popular"].map((f) => <button key={f} className={appFilter === f ? "active" : ""} onClick={() => setAppFilter(f)}>{f}</button>)}</div><label className="cp-search"><Search size={15}/><input value={appSearch} onChange={(e) => setAppSearch(e.target.value)} placeholder="Search apps..." /></label></div>
        <div className="cp-app-grid">{filteredApps.map((app) => <article className="cp-app-card" key={app.name}><div className={"cp-app-mark " + app.tint}>{app.mark}</div><div className="cp-app-card-top"><button className="cp-icon-btn" aria-label={"More " + app.name}><MoreHorizontal size={17}/></button></div><h3>{app.name}</h3><p>{app.detail}</p><div className="cp-card-bottom">{connected.includes(app.name) ? <span className="cp-status"><i/> Connected</span> : <button className="cp-connect" onClick={() => setConnected((old) => [...old, app.name])}>Connect</button>}</div></article>)}</div>
        <div className="cp-apps-foot"><ShieldCheck size={15}/> Connections require your authorization. You can disconnect an app at any time.</div>
      </div>}

      {section === "models" && <div className="cp-model-list">{modelItems.map((model) => <article className={"cp-model-row " + (defaultModel === model.name ? "is-default" : "")} key={model.name}><div className={"cp-model-mark " + model.color}>{model.mark}</div><div className="cp-model-main"><h3>{model.name}</h3><p>{model.detail}</p></div><div className="cp-model-meta"><div className="cp-model-tags">{model.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><small>Context: {model.context} <i/> Speed: {model.name === "Google" ? "Very fast" : "Fast"}</small></div><div className="cp-model-actions"><button className="cp-secondary cp-configure"><Settings2 size={14}/> Configure</button><button className={"cp-toggle " + (modelEnabled.includes(model.name) ? "on" : "")} aria-label={"Toggle " + model.name} onClick={() => setModelEnabled((old) => old.includes(model.name) ? old.filter((n) => n !== model.name) : [...old, model.name])}><span/></button>{defaultModel === model.name ? <span className="cp-default-badge">Default</span> : <button className="cp-set-default" onClick={() => setDefaultModel(model.name)}>Set default</button>}</div></article>)}
        <div className="cp-model-note"><Zap size={15}/> Select a default model for new conversations. Provider credentials are managed securely in settings.</div></div>}

      {section === "design" && <div className="cp-design-workspace">
        <aside className="cp-design-left"><div className="cp-design-tabs">{["Generate", "Edit"].map((tab) => <button key={tab} className={designTab === tab ? "active" : ""} onClick={() => setDesignTab(tab)}>{tab}</button>)}</div><div className="cp-design-prompt-label"><Sparkles size={15}/> {designTab === "Generate" ? "Design with AI" : "Describe your edit"}</div><textarea value={designPrompt} onChange={(e) => setDesignPrompt(e.target.value)} /><button className="cp-primary cp-generate"><WandSparkles size={15}/> Generate design</button><div className="cp-recent-title">Recent designs <button className="cp-icon-btn" aria-label="More recent designs"><MoreHorizontal size={16}/></button></div>{["Riad Luxe","Atlas Retreat","Medina Journal"].map((name, i) => <button className="cp-recent-design" key={name} onClick={() => setDesignName(name)}><div className={"cp-thumb cp-thumb-" + i}><span>{name}</span></div><span>{name}</span><small>{i === 0 ? "Edited just now" : "Last edited yesterday"}</small></button>)}</aside>
        <div className="cp-design-stage"><div className="cp-stage-toolbar"><div className="cp-device-switch">{[{n:"Desktop",I:Monitor},{n:"Tablet",I:Tablet},{n:"Mobile",I:Smartphone}].map(({n,I}) => <button key={n} className={device === n ? "active" : ""} onClick={() => setDevice(n)}><I size={14}/><span>{n}</span></button>)}</div><div className="cp-stage-actions"><button className="cp-icon-btn" aria-label="Zoom out">−</button><span>100%</span><button className="cp-icon-btn" aria-label="Zoom in">+</button></div></div><div className="cp-artboard-wrap"><div className={"cp-artboard cp-artboard-" + device.toLowerCase()}><div className="cp-artboard-nav"><strong>{designName}</strong><div><span>Rooms</span><span>Experience</span><span>About</span></div><button>Book now</button></div><div className="cp-artboard-hero"><span className="cp-artboard-kicker">A PLACE TO SLOW DOWN</span><h2>A boutique<br/>hotel in Marrakech</h2><p>Tradition. Elegance. Unforgettable stays.</p><button>Discover more</button><span className="cp-selection-handle cp-handle-tl"/><span className="cp-selection-handle cp-handle-tr"/><span className="cp-selection-handle cp-handle-bl"/><span className="cp-selection-handle cp-handle-br"/></div><div className="cp-artboard-below"><div/><div/><div/></div></div></div><div className="cp-stage-footer"><span><Circle size={7} fill="currentColor"/> All changes saved</span><span>canvas.html · Live preview</span></div></div>
        <aside className="cp-design-right"><div className="cp-inspector-tabs"><button className="active">Properties</button><button>Layers</button></div><div className="cp-inspector-section"><h4>Typography</h4><label>Font family <select defaultValue="Inter"><option>Inter</option><option>DM Sans</option><option>Lora</option></select></label><div className="cp-two-fields"><label>Size <select defaultValue="36px"><option>36px</option><option>32px</option><option>24px</option></select></label><label>Weight <select defaultValue="600"><option>600</option><option>500</option><option>700</option></select></label></div></div><div className="cp-inspector-section"><h4>Colors</h4><div className="cp-color-row">{["#7B4A31","#B48B70","#F2E7D8","#FFFFFF","#29231E"].map((color) => <button key={color} style={{background:color}} title={color}/>)}</div></div><div className="cp-inspector-section"><h4>Spacing</h4><label>Padding <select defaultValue="24px"><option>24px</option><option>32px</option><option>16px</option></select></label><label>Radius <select defaultValue="8px"><option>8px</option><option>0px</option><option>16px</option></select></label></div><div className="cp-inspector-section"><h4>Element</h4><div className="cp-element-row"><span>Hero heading</span><Code2 size={14}/></div><button className="cp-secondary cp-full"><SlidersHorizontal size={14}/> Advanced styles</button></div></aside>
      </div>}

      {section === "team" && <div className="cp-team-workspace"><aside className="cp-team-workspaces"><div className="cp-team-side-title">Workspaces <button className="cp-icon-btn" aria-label="Add workspace"><Plus size={15}/></button></div>{["Clyrion Workspace","Marketing","Design","Engineering"].map((name,i)=><button className={"cp-workspace-item " + (i===0?"active":"")} key={name}><span className={"cp-workspace-icon wi-"+i}>{["C","M","D","E"][i]}</span>{name}</button>)}<div className="cp-team-voice"><span>Voice rooms</span><button><Circle size={8} fill="#45c982"/> Standup room <small>+3</small></button><button><Circle size={8} fill="#45c982"/> Focus room</button></div></aside><aside className="cp-team-channels"><div className="cp-team-channel-head">Clyrion Product Team <button className="cp-icon-btn" aria-label="Add channel"><Plus size={14}/></button></div><div className="cp-team-channel-group">TEXT CHANNELS</div>{channels.map((channel) => <button key={channel} className={"cp-channel " + (teamChannel===channel?"active":"")} onClick={() => setTeamChannel(channel)}><Hash size={14}/>{channel}</button>)}<div className="cp-team-channel-group cp-team-bottom-label">SHARED</div><button className="cp-channel"><FolderKanban size={14}/> Projects</button><button className="cp-channel"><FileText size={14}/> Files</button></aside><div className="cp-team-chat"><div className="cp-team-chat-header"><div><h3><Hash size={16}/>{teamChannel}</h3><p>Team conversation · Shared context</p></div><div className="cp-team-chat-actions"><button className="cp-icon-btn" aria-label="Share screen"><Monitor size={16}/></button><button className="cp-icon-btn" aria-label="Video call"><Video size={16}/></button><button className="cp-primary cp-call-button"><Phone size={14}/> Start call</button></div></div><div className="cp-team-message-list"><div className="cp-day-divider"><span>Today</span></div><div className="cp-message"><div className="cp-avatar avatar-ay">A</div><div><div className="cp-message-meta"><strong>Ayoub Aouidate</strong><span>10:24 AM</span></div><p>The new design looks amazing! I think we should review the mobile layout before we ship.</p><div className="cp-reaction">⌁ <span>2</span></div></div></div><div className="cp-message"><div className="cp-avatar avatar-yo">Y</div><div><div className="cp-message-meta"><strong>Youssef Harfali</strong><span>10:30 AM</span></div><p>Agreed. I’ll check the responsive states and make sure the team workspace feels good on smaller screens.</p><div className="cp-file-attachment"><FileText size={19}/><div><strong>Clyrion-Launch-Plan.pdf</strong><small>245 KB · Shared file</small></div><button className="cp-icon-btn" aria-label="Open file"><ExternalLink size={14}/></button></div></div></div>{sentMessages.map((msg,i)=><div className="cp-message" key={i}><div className="cp-avatar avatar-ay">A</div><div><div className="cp-message-meta"><strong>You</strong><span>Just now</span></div><p>{msg}</p></div></div>)}</div><form className="cp-team-composer" onSubmit={(e)=>{e.preventDefault();if(message.trim()){setSentMessages((old)=>[...old,message.trim()]);setMessage("");}}}><button type="button" className="cp-icon-btn" aria-label="Attach file"><Paperclip size={16}/></button><input value={message} onChange={(e)=>setMessage(e.target.value)} placeholder={"Message #"+teamChannel}/><button type="button" className="cp-icon-btn" aria-label="Voice message"><Mic size={16}/></button><button type="submit" className="cp-send" aria-label="Send message"><Send size={15}/></button></form></div>{showTeamInfo && <aside className="cp-team-context"><div className="cp-context-head">Team context <button className="cp-icon-btn" onClick={()=>setShowTeamInfo(false)} aria-label="Hide team context"><X size={14}/></button></div><div className="cp-context-card"><span className="cp-context-label">ACTIVE PROJECT</span><h4>Clyrion MVP</h4><p>On track · 2 tasks left</p><div className="cp-progress"><span/></div></div><div className="cp-context-card"><span className="cp-context-label">UPCOMING</span><h4>Product sync</h4><p>Today · 6:00 PM</p><button className="cp-secondary cp-full">Join meeting</button></div><div className="cp-context-card"><span className="cp-context-label">SHARED MEMORY</span><p>Team decisions, project notes and useful context stay together.</p><button className="cp-secondary cp-full">Open team memory</button></div></aside>}</div>}
    </section>
  );
}
