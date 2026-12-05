"use client";

import { useLanguage } from "@/i18n/client";

interface Props {
  items: string[];
  disabled: boolean;
  onRun: (cmd: string) => void;
}

function iconFor(cmd: string) {
  if (cmd.startsWith("cd ")) return "📁";
  if (cmd.startsWith("cat ")) return "📄";
  if (cmd.startsWith("open ")) return "↗";
  return "⚙";
}

export function SuggestionBar({ items, disabled, onRun }: Props) {
  const { lang, t } = useLanguage();
  function label(cmd: string) {
    if (lang === "pt") return cmd;
    if (cmd === "open curriculo.pdf") return t.resumeHint;
    if (cmd === "cat README.md") return t.read;
    if (cmd === "cd ..") return t.up;
    const folder = cmd.slice(3);
    return cmd.startsWith("cd ") && Object.hasOwn(t.sections, folder)
      ? t.sections[folder as keyof typeof t.sections] : cmd;
  }
  return (
    <nav className="suggestions" aria-label={t.suggested}>
      <span className="sug-label">{t.suggestions} →</span>
      <div className="chips">
        {items.map((cmd, i) => (
          <button
            key={cmd}
            type="button"
            className="chip"
            title={lang === "en" ? cmd : cmd === "open curriculo.pdf" ? t.resumeHint : undefined}
            style={{ animationDelay: `${i * 60}ms` }}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              onRun(cmd);
            }}
          >
            <span aria-hidden="true">{iconFor(cmd)}</span> {label(cmd)}
          </button>
        ))}
      </div>
    </nav>
  );
}
