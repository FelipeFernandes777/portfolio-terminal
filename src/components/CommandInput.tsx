import { useLanguage } from "../i18n/client";
import { useState, type KeyboardEvent, type RefObject } from "react";
import { completePrompt, ghostText, optionValue, type Completion, type PromptState } from "../terminal/completion";

interface Props {
  inputRef: RefObject<HTMLInputElement | null>;
  prompt: PromptState;
  completion: Completion | null;
  busy: boolean;
  onChange: (prompt: PromptState) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

export function CommandInput({ inputRef, prompt, completion, busy, onChange, onKeyDown }: Props) {
  const { t } = useLanguage();
  const [caret, setCaret] = useState<number | null>(null);
  const { value, menu } = prompt;
  const position = busy || caret === null ? value.length : Math.min(caret, value.length);
  const ghost = completion && !menu && position === value.length ? ghostText(value, completion) : "";

  function apply(key: "Tab" | "Shift+Tab" | "Escape" | "ArrowRight") {
    if (!completion) return false;
    const next = completePrompt(prompt, completion, key);
    if (!next) return false;
    setCaret(null);
    onChange(next);
    return true;
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    const { key, currentTarget } = event;
    const atEnd = currentTarget.selectionStart === value.length && currentTarget.selectionEnd === value.length;
    const plainRight = key === "ArrowRight" && atEnd &&
      !event.shiftKey && !event.altKey && !event.metaKey && !event.ctrlKey;
    if (key === "Tab" || key === "Escape" || plainRight) {
      const action = key === "Tab" && event.shiftKey ? "Shift+Tab" : key;
      if (apply(action)) {
        event.preventDefault();
        return;
      }
    }
    onKeyDown(event);
  }

  return (
    <>
      <div className="prompt-entry">
        <span className="input-wrap">
          <span aria-hidden="true">
            {value.slice(0, position)}
            <span className={`cursor${busy ? " typing" : ""}`} />
            {value.slice(position)}
            {ghost && <span className="input-ghost">{ghost}</span>}
          </span>
          <input
            ref={inputRef}
            className="input-real"
            value={value}
            onChange={(event) => {
              if (!busy) onChange({ value: event.target.value, menu: null });
            }}
            onSelect={({ currentTarget }) => {
              const index = currentTarget.selectionStart;
              setCaret(index === value.length ? null : index);
            }}
            onKeyDown={handleKey}
            aria-label={t.input}
            role="combobox"
            aria-autocomplete="both"
            aria-expanded={!!menu}
            aria-controls={menu ? "complementos" : undefined}
            aria-activedescendant={menu && menu.index >= 0 ? `opcao-${menu.index}` : undefined}
            aria-description={ghost.trim() ? `${t.suggestion} — ${value}${ghost}. ${t.accept}` : undefined}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
          />
        </span>
        {completion && value.length > 0 && (
          <button
            type="button"
            className="prompt-tab"
            aria-label={t.tab}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              apply("Tab");
              inputRef.current?.focus({ preventScroll: true });
            }}
          >
            ⇥ tab
          </button>
        )}
      </div>
      {menu && (
        <div id="complementos" className="completion-options" role="listbox" aria-label={t.options}>
          {menu.options.map((option, index) => (
            <button
              key={option}
              id={`opcao-${index}`}
              type="button"
              role="option"
              tabIndex={-1}
              aria-selected={menu.index === index}
              className={option.endsWith("/") ? "c-blue" : "c-text"}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                setCaret(null);
                onChange({ value: optionValue(menu, index), menu: null });
                inputRef.current?.focus({ preventScroll: true });
              }}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
