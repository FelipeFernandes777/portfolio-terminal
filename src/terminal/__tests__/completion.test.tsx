import { createRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CommandInput } from "../../components/CommandInput";
import { completePrompt, ghostText, matchCompletion, type Completion, type PromptState } from "../completion";

const initial: PromptState = { value: "cd ~/projetos/a", menu: null };
const choices = matchCompletion("cd ~/projetos/", "a", ["api-web/", "api-cli/"]);

function render(prompt: PromptState, completion: Completion | null) {
  return renderToStaticMarkup(
    <CommandInput
      inputRef={createRef<HTMLInputElement>()}
      prompt={prompt}
      completion={completion}
      busy={false}
      onChange={() => {}}
      onKeyDown={() => {}}
    />,
  );
}

describe("menu do prompt", () => {
  it("mostra o prefixo, percorre a mesma lista nos dois sentidos e realça a seleção", () => {
    const start = completePrompt(initial, choices, "Tab")!;
    expect(start.value).toBe("cd ~/projetos/api-");
    expect(start.menu?.index).toBe(-1);
    const first = completePrompt(start, choices, "Tab")!;
    expect(first.value).toBe("cd ~/projetos/api-web/");
    const second = completePrompt(first, { value: first.value }, "Tab")!;
    expect(second.value).toBe("cd ~/projetos/api-cli/");
    expect(completePrompt(second, choices, "Tab")).toEqual(first);
    expect(completePrompt(first, choices, "Shift+Tab")).toEqual(second);
    expect(completePrompt(start, choices, "Shift+Tab")).toEqual(second);
    const html = render(second, choices);
    expect(html.match(/role="listbox"/g)).toHaveLength(1);
    expect(html).toContain('aria-activedescendant="opcao-1"');
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
  });

  it("Esc restaura a entrada original e a seta direita confirma a pasta selecionada", () => {
    const start = completePrompt(initial, choices, "Tab")!;
    const selected = completePrompt(start, choices, "Tab")!;
    expect(completePrompt(selected, choices, "Escape")).toEqual(initial);
    expect(completePrompt(selected, choices, "ArrowRight")).toEqual({ value: selected.value, menu: null });
  });

  it("oferece o sufixo único em cinza e aceita por Tab ou seta direita", () => {
    const prompt = { value: "git l", menu: null };
    const completion = { value: "git log " };
    expect(ghostText(prompt.value, completion)).toBe("og ");
    expect(render(prompt, completion)).toContain('class="input-ghost">og </span>');
    expect(completePrompt(prompt, completion, "ArrowRight")).toEqual({ value: "git log ", menu: null });
    expect(completePrompt(prompt, completion, "Tab")).toEqual({ value: "git log ", menu: null });
    expect(ghostText(initial.value, choices)).toBe("");
    expect(completePrompt(initial, choices, "ArrowRight")).toBeNull();
  });

  it("oferece o botão móvel apenas durante a digitação de um comando", () => {
    expect(render(initial, choices)).toContain("⇥ tab");
    expect(render({ value: "", menu: null }, { value: "" })).not.toContain("⇥ tab");
    expect(render(initial, null)).not.toContain("⇥ tab");
    expect(render(initial, null)).not.toContain("input-ghost");
  });
});
