import type { Line, Seg } from "./types";

// Markdown mínimo para o `cat`:
//  # títulos            -> roxo, negrito
//  **negrito**          -> verde, negrito (use para resultados)
//  `código`             -> azul
//  [texto](https://...) -> link ciano
//  [texto](cmd:cd x)    -> comando clicável
//  [pendente] / [a escrever] no início da linha -> amarelo
//  ```bloco```          -> preservado (diagramas ASCII); ```diagram colore caixas

const INLINE = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)/g;

export function inline(text: string): Seg[] {
  const out: Seg[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ text: text.slice(last, i), color: "text" });
    if (m[1] !== undefined) out.push({ text: m[1], color: "green", bold: true });
    else if (m[2] !== undefined) out.push({ text: m[2], color: "blue" });
    else if (m[3] !== undefined) {
      const target = m[4];
      if (target.startsWith("cmd:")) out.push({ text: m[3], color: "blue", underline: true, cmd: target.slice(4) });
      else out.push({ text: m[3], color: "cyan", underline: true, href: target });
    }
    last = i + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), color: "text" });
  return out;
}

/** Num bloco ```diagram, o texto entre colchetes vira destaque: [Next.js] */
function diagramLine(raw: string): Line {
  const out: Seg[] = [];
  const re = /\[([^\]]+)\]/g;
  let last = 0;
  const palette = ["cyan", "green", "blue", "red", "purple", "yellow"] as const;
  let k = 0;
  for (const m of raw.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ text: raw.slice(last, i), color: "muted" });
    out.push({ text: " " + m[1] + " ", color: palette[k++ % palette.length] });
    last = i + m[0].length;
  }
  if (last < raw.length) out.push({ text: raw.slice(last), color: "muted" });
  return out.length ? out : [{ text: " " }];
}

export function mdToLines(md: string): Line[] {
  const out: Line[] = [];
  let fence: string | null = null;
  for (const raw of md.replace(/\r/g, "").split("\n")) {
    const f = raw.trim().match(/^```(\w*)/);
    if (f) {
      fence = fence === null ? f[1] || "plain" : null;
      continue;
    }
    if (fence !== null) {
      out.push(fence === "diagram" ? diagramLine(raw) : [{ text: raw || " ", color: "muted" }]);
      continue;
    }
    if (/^#{1,4}\s/.test(raw)) {
      out.push([{ text: raw, color: "purple", bold: true }]);
      continue;
    }
    if (/^\s*\[(pendente|a escrever|todo)\]/i.test(raw)) {
      out.push([{ text: raw, color: "yellow" }]);
      continue;
    }
    const li = raw.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (li) {
      out.push([{ text: `${li[1]}${li[2] === "*" ? "-" : li[2]} `, color: "muted" }, ...inline(li[3])]);
      continue;
    }
    if (/^>\s?/.test(raw)) {
      out.push([{ text: "│ ", color: "muted" }, ...inline(raw.replace(/^>\s?/, "")).map((s) => ({ ...s, color: s.color === "text" ? ("muted" as const) : s.color }))]);
      continue;
    }
    out.push(raw.trim() ? inline(raw) : []);
  }
  // remove linhas vazias no fim
  while (out.length && out[out.length - 1].length === 0) out.pop();
  return out;
}

/** Texto puro do markdown, para SEO e modo visual simples. */
export function mdTitle(md: string): string | null {
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : null;
}
