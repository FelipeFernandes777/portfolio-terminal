// Só roda no servidor / no build: lê a pasta `content/` e monta o sistema de arquivos virtual.
//
//  content/
//    _links.json        -> links/downloads da pasta  [{ "name": "curriculo.pdf", "href": "/curriculo.pdf", "download": true }]
//    projetos/
//      _meta.json       -> { "description": "texto do ls -l", "order": 1 }
//      puxacrm/README.md
//
// Arquivos e pastas que começam com "_" ou "." não aparecem no terminal.
import fs from "node:fs";
import path from "node:path";
import type { DirNode, FsNode, LinkNode } from "@/terminal/types";

const CONTENT_DIR = path.join(process.cwd(), "content");

interface Meta {
  description?: string;
  order?: number;
}

function readJson<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function readDir(abs: string, name: string): DirNode & { order: number } {
  const meta = readJson<Meta>(path.join(abs, "_meta.json"), {});
  const links = readJson<Omit<LinkNode, "type">[]>(path.join(abs, "_links.json"), []);
  const dirs: (DirNode & { order: number })[] = [];
  const files: FsNode[] = [];
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    if (entry.name.startsWith("_") || entry.name.startsWith(".")) continue;
    const full = path.join(abs, entry.name);
    if (entry.isDirectory()) dirs.push(readDir(full, entry.name));
    else if (/\.(md|txt)$/.test(entry.name)) files.push({ type: "file", name: entry.name, content: fs.readFileSync(full, "utf8") });
  }
  dirs.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  files.sort((a, b) => (a.name === "README.md" ? -1 : b.name === "README.md" ? 1 : a.name.localeCompare(b.name)));
  return {
    type: "dir",
    name,
    description: meta.description,
    order: meta.order ?? 99,
    children: [...dirs.map(strip), ...files, ...links.map((l) => ({ type: "link" as const, ...l }))],
  };
}

function strip(d: DirNode & { order?: number }): DirNode {
  return { type: "dir", name: d.name, description: d.description, children: d.children.map((c) => (c.type === "dir" ? strip(c) : c)) };
}

let cache: DirNode | null = null;

export function getTree(): DirNode {
  if (!cache || process.env.NODE_ENV === "development") cache = strip(readDir(CONTENT_DIR, "~"));
  return cache;
}
