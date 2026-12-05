import { useEffect, useRef, type ReactNode } from "react";
import type { Color } from "@/terminal/types";

export function Badge({ text, color }: { text: string; color?: Color }) {
  return <span className={`badge c-${color ?? "text"}`}><span>{text}</span></span>;
}

interface BarProps {
  label: string;
  value: string;
  color?: Color;
  ratio?: number;
  children?: ReactNode;
}

// A medida numérica fica legível mesmo sem animação ou sem IntersectionObserver.
export function BarRow({ label, value, color, ratio, children }: BarProps) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = row.current;
    if (!node || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      node.classList.add("bar-visible");
      observer.disconnect();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="bar-row" ref={row}>
      <span className="bar-label">{label}</span>
      <span className="bar-track" aria-hidden="true">
        <span
          className={`bar-fill c-${color}`}
          style={ratio === undefined ? undefined : { width: `${ratio * 100}%`, minWidth: ratio ? 2 : 0 }}
        >{children}</span>
      </span>
      <strong>{value}</strong>
    </div>
  );
}
