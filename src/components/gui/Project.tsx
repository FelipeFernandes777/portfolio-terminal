import { useEffect, useRef } from "react";
import { useLanguage } from "@/i18n/client";
import { mdTitle } from "@/terminal/markdown";
import type { DirNode, Path } from "@/terminal/types";
import { Markdown } from "./Markdown";

interface Props {
  project: DirNode;
  source: string;
  open: boolean;
  onToggle: () => void;
  openTerminal: (path: Path, command?: string) => void;
}

export function Project({ project, source, open, onToggle, openTerminal }: Props) {
  const { t } = useLanguage();
  const labels: Record<string, string> = t.projects;
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const id = `projeto-${encodeURIComponent(project.name)}`;
  const path = ["projetos", project.name];
  const command = `cd ${path.join("/")}`;

  useEffect(() => {
    if (!open) return;
    panel.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "start" });
  }, [open]);

  function close() {
    onToggle();
    trigger.current?.focus();
  }

  return (
    <>
      <div className="gui-card">
        <p className="gui-label">{labels[project.name] ?? t.project}</p>
        <h3>
          <button
            ref={trigger}
            type="button"
            id={id}
            aria-expanded={open}
            aria-controls={`${id}-detalhes`}
            onClick={onToggle}
          >
            {mdTitle(source) ?? project.name}
          </button>
        </h3>
        <p className="gui-muted">{project.description}</p>
        <button
          type="button"
          className="gui-command"
          title={`${t.openTerminal} — ${command}`}
          onClick={() => openTerminal(path)}
        >
          $ {command}
        </button>
      </div>
      <article
        ref={panel}
        id={`${id}-detalhes`}
        className="gui-case"
        aria-labelledby={id}
        hidden={!open}
        tabIndex={-1}
      >
        {open && (
          <>
            <button type="button" className="gui-close" onClick={close}>{t.closeProject}</button>
            <Markdown source={source} headingOffset={2} onCommand={(cmd) => openTerminal(path, cmd)} />
          </>
        )}
      </article>
    </>
  );
}
