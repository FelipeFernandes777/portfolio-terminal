"use client";

interface Props {
  items: string[];
  disabled: boolean;
  onRun: (cmd: string) => void;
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
            {cmd}
          </button>
        ))}
      </div>
    </nav>
  );
}
