export interface Completion {
  value: string;
  options?: string[];
}

interface Menu {
  original: string;
  prefix: string;
  options: string[];
  index: number;
}

export interface PromptState {
  value: string;
  menu: Menu | null;
}

function commonPrefix(options: string[]) {
  let prefix = options[0];
  for (const option of options) {
    while (!option.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

function finish(option: string) {
  return option.endsWith("/") ? option : option + " ";
}

export function matchCompletion(prefix: string, partial: string, candidates: string[]): Completion {
  const options = candidates.filter((name) => name.startsWith(partial));
  if (!options.length) return { value: prefix + partial };
  if (options.length === 1) return { value: prefix + finish(options[0]) };
  return { value: prefix + commonPrefix(options), options };
}

export function ghostText(input: string, completion: Completion) {
  if (completion.options || !completion.value.startsWith(input)) return "";
  return completion.value.slice(input.length);
}

export function optionValue(menu: Menu, index: number) {
  return menu.prefix + finish(menu.options[index]);
}

/** O menu guarda a primeira lista, mesmo quando o valor selecionado já é um caminho completo. */
export function completePrompt(
  prompt: PromptState,
  completion: Completion,
  key: "Tab" | "Shift+Tab" | "Escape" | "ArrowRight",
): PromptState | null {
  let { menu } = prompt;
  if (key === "Escape") return menu ? { value: menu.original, menu: null } : null;
  if (key === "ArrowRight") {
    if (menu) return { value: prompt.value, menu: null };
    if (!ghostText(prompt.value, completion)) return null;
    return { value: completion.value, menu: null };
  }

  if (!menu) {
    const { value, options } = completion;
    if (!options) {
      if (key === "Shift+Tab" || value === prompt.value) return null;
      return { value, menu: null };
    }
    menu = {
      original: prompt.value,
      prefix: value.slice(0, value.length - commonPrefix(options).length),
      options,
      index: -1,
    };
    if (key === "Tab") return { value, menu };
  }

  const count = menu.options.length;
  const previous = menu.index < 0 ? 0 : menu.index;
  const index = key === "Shift+Tab" ? (previous + count - 1) % count : (menu.index + 1) % count;
  return { value: optionValue(menu, index), menu: { ...menu, index } };
}
