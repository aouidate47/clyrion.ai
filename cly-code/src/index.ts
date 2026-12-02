#!/usr/bin/env node
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { resolve } from "node:path";
import { config as loadEnv } from "./load-env.js";
import { askAabd } from "./n8n.js";
import { listFiles, readWorkspaceFile, searchWorkspace } from "./workspace.js";
import type { AgentMode, AgentConfig } from "./types.js";

loadEnv();

const RED = "\\x1b[31m";
const MUTED = "\\x1b[90m";
const WHITE = "\\x1b[97m";
const RESET = "\\x1b[0m";
const BOLD = "\\x1b[1m";

function say(text: string): void { output.write(text + "\\n"); }
function banner(): void {
  say(`${RED}${BOLD}  CLY CODE${RESET} ${MUTED}by Clyrion · terminal coding agent${RESET}`);
  say(`${MUTED}  Type a task, /help for commands, /exit to quit.${RESET}\\n`);
}

function parseArgs(): { workspace: string } {
  const args = process.argv.slice(2);
  const flag = args.indexOf("--workspace");
  return { workspace: resolve(flag >= 0 && args[flag + 1] ? args[flag + 1] : process.cwd()) };
}

async function main(): Promise<void> {
  const workspace = parseArgs().workspace;
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  const webhookSecret = process.env.N8N_WEBHOOK_SECRET;
  const config: AgentConfig = {
    webhookUrl: webhookUrl ?? "",
    webhookSecret: webhookSecret ?? "",
    modelName: process.env.CLY_MODEL ?? "Gemini via n8n",
    workspace
  };

  banner();
  say(`${MUTED}Workspace:${RESET} ${workspace}`);
  say(`${MUTED}Model:${RESET} ${config.modelName}`);
  if (!webhookUrl || !webhookSecret) {
    say(`${RED}AI connection not configured.${RESET} Copy .env.example to .env and set N8N_WEBHOOK_URL + N8N_WEBHOOK_SECRET.\\n`);
  }

  const rl = createInterface({ input, output, terminal: true });
  const sessionId = randomUUID();
  let mode: AgentMode = "build";

  while (true) {
    let line: string;
    try { line = (await rl.question(`${RED}cly${RESET} ${MUTED}[${mode}]${RESET} ${WHITE}› ${RESET}`)).trim(); }
    catch { break; }
    if (!line) continue;
    if (line === "/exit" || line === "/quit") break;
    if (line === "/help") {
      say(`Commands:
  /help                 Show commands
  /plan                 Switch to plan mode (no file changes)
  /build                Switch to build mode
  /files [path]         List workspace files
  /read <file>          Read a text file
  /search <text>        Search project text
  /workspace            Show current workspace
  /exit                 Quit
\\nAI tasks are sent to Aabd through your existing n8n Gemini webhook.`);
      continue;
    }
    if (line === "/plan") { mode = "plan"; say("Plan mode enabled. No files are modified by this CLI."); continue; }
    if (line === "/build") { mode = "build"; say("Build mode enabled. File writes and shell execution are not yet enabled in this MVP."); continue; }
    if (line === "/workspace") { say(workspace); continue; }
    if (line.startsWith("/files")) {
      const target = line.slice(6).trim() || ".";
      try { say((await listFiles(workspace, target)).join("\\n") || "(no files found)"); }
      catch (error) { say(String(error)); }
      continue;
    }
    if (line.startsWith("/read ")) {
      try { say(await readWorkspaceFile(workspace, line.slice(6).trim())); }
      catch (error) { say(String(error)); }
      continue;
    }
    if (line.startsWith("/search ")) {
      const matches = await searchWorkspace(workspace, line.slice(8).trim());
      say(matches.join("\\n") || "No matches.");
      continue;
    }

    if (!config.webhookUrl || !config.webhookSecret) {
      say(`${RED}Configure N8N_WEBHOOK_URL and N8N_WEBHOOK_SECRET first.${RESET}`);
      continue;
    }

    const context = (await listFiles(workspace, ".", 120)).join("\\n");
    const systemTask = [
      "You are Aabd, the coding agent inside CLY Code by Clyrion.",
      "The user is working in the local project shown below.",
      `Mode: ${mode}. In plan mode, provide a plan only and do not propose that changes were applied.`,
      "In build mode, explain the exact files and code changes needed. This MVP cannot apply edits or run shell commands yet.",
      "Never claim you read file contents unless they are included. Ask for specific files using /read when necessary.",
      "Be concise, technically precise, and preserve existing project conventions.",
      `Workspace: ${workspace}`,
      `Visible file list:\\n${context}`
    ].join("\\n\\n");

    try {
      say(`${MUTED}Aabd is thinking…${RESET}`);
      const reply = await askAabd(config, `${systemTask}\\n\\nUser task: ${line}`, sessionId);
      say(`\\n${reply.text}\\n`);
    } catch (error) {
      say(`${RED}Request failed: ${error instanceof Error ? error.message : String(error)}${RESET}`);
    }
  }

  rl.close();
  say("CLY Code session ended.");
}

main().catch(error => { console.error(error); process.exitCode = 1; });
