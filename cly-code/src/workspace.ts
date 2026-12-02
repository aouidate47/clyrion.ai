import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const IGNORE = new Set([".git", "node_modules", ".next", "dist", "build", ".turbo", "coverage"]);

export function safePath(root: string, relativePath: string): string {
  const target = path.resolve(root, relativePath || ".");
  const rel = path.relative(root, target);
  if (rel.startsWith("..") || path.isAbsolute(rel)) throw new Error("Path escapes the current workspace.");
  return target;
}

export async function listFiles(root: string, relative = ".", limit = 160): Promise<string[]> {
  const start = safePath(root, relative);
  const results: string[] = [];
  async function walk(dir: string): Promise<void> {
    if (results.length >= limit) return;
    let entries;
    try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (results.length >= limit) break;
      if (entry.name.startsWith(".") && entry.name !== ".env.example") continue;
      if (IGNORE.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else results.push(path.relative(root, full));
    }
  }
  await walk(start);
  return results;
}

export async function readWorkspaceFile(root: string, relativePath: string): Promise<string> {
  const full = safePath(root, relativePath);
  const info = await stat(full);
  if (!info.isFile()) throw new Error("The requested path is not a file.");
  if (info.size > 120_000) throw new Error("File is larger than 120 KB; inspect a smaller file.");
  return readFile(full, "utf8");
}

export async function searchWorkspace(root: string, query: string): Promise<string[]> {
  const files = await listFiles(root, ".", 500);
  const matches: string[] = [];
  for (const file of files) {
    if (matches.length >= 60) break;
    try {
      const content = await readWorkspaceFile(root, file);
      const lines = content.split(/\r?\n/);
      lines.forEach((line, index) => {
        if (line.toLowerCase().includes(query.toLowerCase()) && matches.length < 60) {
          matches.push(`${file}:${index + 1}: ${line.trim().slice(0, 220)}`);
        }
      });
    } catch { /* skip binary, large or unreadable files */ }
  }
  return matches;
}
