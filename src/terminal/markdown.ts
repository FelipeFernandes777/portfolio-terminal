import { htmlLang, type Lang } from "../i18n/locale";
import type { Color, Line, Seg } from "./types";

const palette = ["cyan", "green", "blue", "red", "purple", "yellow"] as const;

export function badge(text: string): Seg {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return { text, badge: true, color: palette[hash % palette.length] };
}

const INLINE = /\*\*(.+?)\*\*|`([^`\n]+)`|\[([^\]\n]+)\]\(([^)\n]+)\)|\[\[([^\]\n]+)\]\]|\*([^*\n]+)\*/g;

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
    } else if (m[5] !== undefined) out.push(badge(m[5]));
    else out.push({ text: m[6], italic: true, color: "text" });
    last = i + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), color: "text" });
  return out;
}

/** Num bloco ```diagram, o texto entre colchetes vira destaque: [Next.js] */
export function diagramLine(raw: string): Line {
  const out: Seg[] = [];
  const re = /\[([^\]]+)\]/g;
  let last = 0;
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

export const translationMarker = "**Translated from Portuguese**";

export interface Quote {
  kind: "quote";
  name: string;
  details: string;
  paragraphs: string[];
}

export interface Bar {
  label: string;
  value: string;
  ratio: number;
  color: "red" | "yellow" | "green";
}

const callouts = {
  destaque: { icon: "★", color: "green" },
  info: { icon: "ℹ", color: "blue" },
  pendente: { icon: "⚠", color: "yellow" },
} as const;

type Block =
  | Quote
  | { kind: "image"; caption: string; src: string }
  | { kind: "text"; lines: string[] }
  | { kind: "code"; language: string; lines: string[] }
  | { kind: "callout"; text: string; icon: string; color: Color }
  | { kind: "bars"; rows: Bar[] };

function parseBars(lines: string[], lang: Lang): Bar[] | null {
  const number = new Intl.NumberFormat(htmlLang(lang), { maximumSignificantDigits: 12 });
  const data = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    const parts = line.split("|").map((part) => part.trim());
    const [label, raw, unit] = parts;
    if (parts.length !== 3 || !label || !/^\d+(?:[.,]\d+)?$/.test(raw)) return null;
    const amount = Number(raw.replace(",", "."));
    // Compara tempos em ms, mesmo quando o autor mistura s e ms.
    const size = unit === "s" ? amount * 1000 : amount;
    if (!Number.isFinite(size)) return null;
    const value = unit === "ms" && amount >= 1000
      ? `${number.format(amount / 1000)} s`
      : `${number.format(amount)} ${unit}`.trim();
    data.push({ label, size, value });
  }
  if (!data.length) return null;
  const sizes = data.map(({ size }) => size);
  const max = Math.max(...sizes);
  const min = Math.min(...sizes);
  return data.map(({ label, value, size }) => ({
    label, value,
    ratio: max ? size / max : 0,
    color: size === min ? "green" : size === max ? "red" : "yellow",
  }));
}

/** Os dois modos compartilham os limites dos blocos, inclusive os trechos literais. */
export function parseBlocks(md: string, lang: Lang = "pt"): Block[] {
  const lines = md.replace(/\r/g, "").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i++];
    const fence = line.trim().match(/^```(\w*)/);
    if (fence) {
      const code = [];
      while (i < lines.length && !lines[i].trim().startsWith("```")) code.push(lines[i++]);
      if (i < lines.length) i++;
      const rows = fence[1] === "bars" ? parseBars(code, lang) : null;
      blocks.push(rows ? { kind: "bars", rows } : { kind: "code", language: fence[1], lines: code });
      continue;
    }
    const image = line.trim().match(/^!\[([^\]]+)\]\((\/(?!\/)[\w./-]+\.(?:webp|png|jpe?g|avif|gif))\)$/i);
    if (image && !image[2].split("/").includes("..")) {
      blocks.push({ kind: "image", caption: image[1], src: image[2] });
      continue;
    }
    const quote = line.match(/^:::quote\s+([^|]+)\|(.+)$/);
    if (quote) {
      const end = lines.findIndex((row, index) => index >= i && row.trim() === ":::");
      if (end !== -1) {
        const paragraphs = lines.slice(i, end).join("\n").trim().split(/\n\s*\n/);
        blocks.push({ kind: "quote", name: quote[1].trim(), details: quote[2].trim(), paragraphs });
        i = end + 1;
        continue;
      }
    }
    const callout = line.match(/^>\s*\[!(destaque|info|pendente)\]\s*(.*)$/);
    if (callout) {
      const type = callout[1] as keyof typeof callouts;
      blocks.push({ kind: "callout", ...callouts[type], text: callout[2] });
      continue;
    }
    const previous = blocks.at(-1);
    if (previous?.kind === "text") previous.lines.push(line);
    else blocks.push({ kind: "text", lines: [line] });
  }
  return blocks;
}

function textLine(raw: string): Line {
  const title = raw.match(/^#\s+(.+)$/);
  if (title) {
    const text = title[1].trim();
    return [
      { text, color: "purple", bold: true, block: "title" },
      { text: "━".repeat(Array.from(text.normalize("NFC")).length), color: "purple" },
    ];
  }
  if (/^##\s/.test(raw)) return [{ text: raw.replace(/^##\s+/, "▸ "), color: "cyan", bold: true }];
  if (/^#{3,4}\s/.test(raw)) return [{ text: raw, color: "purple", bold: true }];
  if (/^\s*\[(pendente|a escrever|todo)\]/i.test(raw)) return [{ text: raw, color: "yellow" }];
  const li = raw.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
  if (li) {
    return [{ text: `${li[1]}${li[2] === "*" ? "-" : li[2]} `, color: "muted" }, ...inline(li[3])];
  }
  if (raw.startsWith(">")) {
    return [{ text: "│ ", color: "muted" }, ...inline(raw.replace(/^>\s?/, "")).map((seg) =>
      seg.color === "text" ? { ...seg, color: "muted" as const } : seg)];
  }
  return raw.trim() ? inline(raw) : [];
}

export function mdToLines(md: string, lang: Lang = "pt"): Line[] {
  const out: Line[] = [];
  for (const block of parseBlocks(md, lang)) {
    switch (block.kind) {
      case "text":
        out.push(...block.lines.map(textLine));
        break;
      case "code":
        for (const raw of block.lines) {
          out.push(block.language === "diagram" ? diagramLine(raw) : [{ text: raw || " ", color: "muted" }]);
        }
        break;
      case "image":
        out.push([{ text: block.caption, src: block.src, block: "image" }]);
        break;
      case "quote": {
        const split = block.paragraphs.indexOf(translationMarker);
        const body = split < 0 ? inline(block.paragraphs.join("\n\n")) : [
          ...inline(block.paragraphs.slice(0, split).join("\n\n")).map((seg) => ({ ...seg, lang: "pt-BR" as const })),
          ...inline("\n\n" + block.paragraphs.slice(split).join("\n\n")),
        ];
        out.push([
          { text: "“", block: "quote", color: "cyan" },
          ...body,
          { text: `\n\n— ${block.name}`, color: "yellow", bold: true },
          { text: `\n${block.details}`, color: "muted" },
        ]);
        break;
      }
      case "callout":
        out.push([{ text: block.icon, block: "callout", color: block.color }, ...inline(block.text)]);
        break;
      case "bars":
        for (const row of block.rows) {
          const width = row.ratio ? Math.max(1, Math.round(row.ratio * 40)) : 0;
          out.push([
            { text: row.label, block: "bar" },
            { text: "█".repeat(width), color: row.color },
            { text: row.value, bold: true },
          ]);
        }
        break;
    }
  }
  while (out.length && out[out.length - 1].length === 0) out.pop();
  return out;
}

/** Texto puro do markdown, para SEO e modo visual simples. */
export function mdTitle(md: string): string | null {
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : null;
}
