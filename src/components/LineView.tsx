"use client";

import { publicHref } from "@/lib/paths";
import { useLanguage } from "@/i18n/client";
import type { CSSProperties } from "react";
import type { Line, Seg } from "@/terminal/types";
import { Screenshot } from "./Screenshot";
import { Badge, BarRow } from "./MarkdownParts";

interface Props {
  line: Line;
  onCommand: (cmd: string) => void;
  /** atraso da animação de entrada, em ms */
  delay?: number;
}

function cls(seg: Seg) {
  return ["seg", `c-${seg.color ?? "text"}`, seg.bold && "b", seg.underline && "u"].filter(Boolean).join(" ");
}

export function SegView({ seg, onCommand }: { seg: Seg; onCommand: (cmd: string) => void }) {
  const { t } = useLanguage();
  if (seg.badge) return <Badge text={seg.text} color={seg.color} />;
  if (seg.italic) return <em className={cls(seg)}>{seg.text}</em>;
  if (seg.block === "quote" || seg.block === "callout") {
    return <span className={cls(seg) + " block-icon"} aria-hidden="true">{seg.text}</span>;
  }
  if (seg.cmd) {
    const cmd = seg.cmd;
    return (
      <button type="button" className={cls(seg) + " clickable"} onClick={(e) => { e.stopPropagation(); onCommand(cmd); }} title={`${t.run} — ${cmd}`}>
        {seg.text}
      </button>
    );
  }
  if (seg.href) {
    const external = /^https?:/.test(seg.href);
    return (
      <a className={cls(seg) + " clickable"} href={publicHref(seg.href)} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} download={seg.download || undefined} onClick={(e) => e.stopPropagation()}>
        {seg.text}
      </a>
    );
  }
  return <span lang={seg.lang} className={cls(seg)}>{seg.text}</span>;
}

function Banner({ art, label }: { art: string; label: string }) {
  const rows = art.split("\n");
  return (
    <div role="img" aria-label={label}>
      <strong className="banner-compact">{label}</strong>
      <div className="banner-art" aria-hidden="true">
        {rows.map((row, i) => {
          const position = i / Math.max(1, rows.length - 1);
          const end = position < 0.5 ? "cyan" : "purple";
          const weight = Math.abs(position * 2 - 1) * 100;
          const color = `color-mix(in srgb, var(--term-${end}) ${weight}%, var(--term-blue))`;
          return <span key={i} style={{ color, animationDelay: `${i * 45}ms` }}>{row}</span>;
        })}
      </div>
    </div>
  );
}

export function LineView({ line, onCommand, delay = 0 }: Props) {
  const style: CSSProperties | undefined = delay ? { animationDelay: `${delay}ms` } : undefined;
  const block = line[0]?.block;
  const extra = block === "callout" ? `callout tone-${line[0].color}` : block ? `term-${block}` : "";
  const segments = (items: Line) => items.map((seg, i) => <SegView key={i} seg={seg} onCommand={onCommand} />);

  function content() {
    switch (block) {
      case "image":
        return <Screenshot src={line[0].src!} caption={line[0].text} />;
      case "banner":
        return <Banner art={line[0].text} label={line[1].text} />;
      case "bar":
        return <BarRow label={line[0].text} color={line[1].color} value={line[2].text}>{line[1].text}</BarRow>;
      case "title":
        return <>{segments([line[0]])}<span className="title-rule" aria-hidden="true">{line[1].text}</span></>;
      case "tip":
        return (
          <div role="note" aria-label={line[0].text}>
            <div className="tip-edge" aria-hidden="true">╭─ <strong>{line[0].text}</strong> <span />╮</div>
            <div className="tip-body">{segments(line.slice(1))}</div>
            <div className="tip-edge" aria-hidden="true">╰<span />╯</div>
          </div>
        );
      default:
        return line.length ? segments(line) : " ";
    }
  }

  return <div className={`line reveal ${extra}`} style={style}>{content()}</div>;
}
