"use client";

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
  return (
    <nav className="suggestions" aria-label="Comandos sugeridos">
      <span className="sug-label">sugestões →</span>
      <div className="chips">
        {items.map((cmd, i) => (
          <button
            key={cmd}
            type="button"
            className="chip"
            style={{ animationDelay: `${i * 60}ms` }}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              onRun(cmd);
            }}
          >
            <span aria-hidden="true">{iconFor(cmd)}</span> {cmd}
          </button>
        ))}
      </div>
    </nav>
  );
}
