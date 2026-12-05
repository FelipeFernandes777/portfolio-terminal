"use client";

import { useEffect, useState } from "react";
import type { DirNode, Mode } from "@/terminal/types";
import { LanguageContext } from "@/i18n/client";
import { languageKey, localizedUrl, type Lang } from "@/i18n/locale";
import { GuiView } from "./GuiView";
import { Terminal } from "./Terminal";

const MODE_KEY = "portfolio:mode";

export function TerminalApp({ root, lang }: { root: DirNode; lang: Lang }) {
  const [mode, setMode] = useState<Mode | null>(null);

  useEffect(() => {
    let saved: Mode = "terminal";
    try {
      // Links diretos mantêm o idioma da URL. A raiz usa a preferência salva.
      if (window.location.pathname === localizedUrl([], "pt") && localStorage.getItem(languageKey) === "en") {
        window.location.replace(localizedUrl([], "en") + window.location.search + window.location.hash);
        return;
      }
      if (localStorage.getItem(MODE_KEY) === "gui") saved = "gui";
    } catch {}
    setMode(saved);
  }, []);

  const change = (m: Mode) => {
    setMode(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {}
  };

  return (
    <main className={`app mode-${mode ?? "loading"}`}>
      <LanguageContext.Provider value={lang}>
        {mode === "gui" && <GuiView root={root} onTerminal={() => change("terminal")} />}
        {mode === "terminal" && <Terminal root={root} onModeChange={change} />}
        {mode === null && <div className="window window-loading" aria-hidden="true" />}
      </LanguageContext.Provider>
    </main>
  );
}
