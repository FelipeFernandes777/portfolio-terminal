"use client";

import { useEffect, useState } from "react";
import type { DirNode, Mode } from "@/terminal/types";
import { GuiView } from "./GuiView";
import { Terminal } from "./Terminal";

const MODE_KEY = "portfolio:mode";

export function TerminalApp({ root }: { root: DirNode }) {
  const [mode, setMode] = useState<Mode | null>(null);

  useEffect(() => {
    let saved: Mode = "terminal";
    try {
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
      {mode === "gui" && <GuiView root={root} onTerminal={() => change("terminal")} />}
      {mode === "terminal" && <Terminal root={root} onModeChange={change} />}
      {mode === null && <div className="window window-loading" aria-hidden="true" />}
    </main>
  );
}
