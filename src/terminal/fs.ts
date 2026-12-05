import type { DirNode, FsNode, Path } from "./types";

export function getNode(root: DirNode, path: Path): FsNode | null {
  let cur: FsNode = root;
  for (const part of path) {
    if (cur.type !== "dir") return null;
    const next: FsNode | undefined = cur.children.find((c) => c.name === part);
    if (!next) return null;
    cur = next;
  }
  return cur;
}

export function getDir(root: DirNode, path: Path): DirNode | null {
  const n = getNode(root, path);
  return n && n.type === "dir" ? n : null;
}

/** Resolve "..", ".", "~", "~/x" e caminhos relativos a partir de cwd. */
export function resolvePath(cwd: Path, input: string): Path {
  let rest = input.trim();
  let base: Path;
  if (rest === "" || rest === "~") return [];
  if (rest.startsWith("~/")) {
    base = [];
    rest = rest.slice(2);
  } else if (rest.startsWith("/")) {
    base = [];
    rest = rest.slice(1);
  } else {
    base = [...cwd];
  }
  for (const seg of rest.split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") {
      base.pop();
      continue;
    }
    base.push(seg);
  }
  return base;
}

export const pathLabel = (p: Path) => (p.length ? "~/" + p.join("/") : "~");

export const pathUrl = (p: Path) => (p.length ? "/" + p.map(encodeURIComponent).join("/") + "/" : "/");

export function urlToPath(pathname: string): Path {
  return pathname
    .split("/")
    .filter(Boolean)
    .map((s) => decodeURIComponent(s));
}

/** Caminho relativo curto de `from` até `to`, para montar comandos clicáveis. */
export function relativePath(from: Path, to: Path): string {
  let i = 0;
  while (i < from.length && i < to.length && from[i] === to[i]) i++;
  const up = from.length - i;
  if (up > 1) return pathLabel(to);
  const parts = [...Array(up).fill(".."), ...to.slice(i)];
  return parts.join("/") || ".";
}

export function sortedChildren(dir: DirNode): FsNode[] {
  const rank = (n: FsNode) => (n.type === "dir" ? 0 : n.type === "file" ? 1 : 2);
  return [...dir.children].sort((a, b) => rank(a) - rank(b));
}

export function allDirPaths(root: DirNode, prefix: Path = []): Path[] {
  const out: Path[] = [];
  for (const c of root.children) {
    if (c.type === "dir") {
      const p = [...prefix, c.name];
      out.push(p, ...allDirPaths(c, p));
    }
  }
  return out;
}
