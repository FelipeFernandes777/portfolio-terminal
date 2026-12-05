"use client";

import type { CSSProperties } from "react";
import type { Line, Seg } from "@/terminal/types";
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
  if (seg.badge) return <Badge text={seg.text} color={seg.color} />;
  if (seg.italic) return <em className={cls(seg)}>{seg.text}</em>;
  if (seg.block === "quote" || seg.block === "callout") {
    return <span className={cls(seg) + " block-icon"} aria-hidden="true">{seg.text}</span>;
  }
  if (seg.cmd) {
    const cmd = seg.cmd;
    return (
      <button type="button" className={cls(seg) + " clickable"} onClick={(e) => { e.stopPropagation(); onCommand(cmd); }} title={`executar: ${cmd}`}>
        {seg.text}
      </button>
    );
  }
  if (seg.href) {
    const external = /^https?:/.test(seg.href);
    return (
      <a className={cls(seg) + " clickable"} href={seg.href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} download={seg.download || undefined} onClick={(e) => e.stopPropagation()}>
        {seg.text}
      </a>
    );
  }
  return <span className={cls(seg)}>{seg.text}</span>;
}

export function LineView({ line, onCommand, delay = 0 }: Props) {
  const style: CSSProperties | undefined = delay ? { animationDelay: `${delay}ms` } : undefined;
  const block = line[0]?.block;
  const extra = block === "callout" ? `callout tone-${line[0].color}` : block ? `term-${block}` : "";
  return (
    <div className={`line reveal ${extra}`} style={style}>
      {block === "bar" ? (
        <BarRow label={line[0].text} color={line[1].color} value={line[2].text}>{line[1].text}</BarRow>
      ) : line.length ? line.map((s, i) => <SegView key={i} seg={s} onCommand={onCommand} />) : " "}
    </div>
  );
}
