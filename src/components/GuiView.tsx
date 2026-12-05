"use client";

// TAREFA DO CODEX (ver AGENTS.md, tarefa 2): substituir este esqueleto pela versão
// completa do "modo visual" desenhada no Figma (seção 03 · Mobile e modo visual).
// O contrato (props) deve continuar o mesmo.

import { profile } from "@/config/profile";
import type { DirNode } from "@/terminal/types";

interface Props {
  root: DirNode;
  onTerminal: () => void;
}

export function GuiView({ root, onTerminal }: Props) {
  const projetos = root.children.find((c) => c.type === "dir" && c.name === "projetos");
  return (
    <div className="gui">
      <nav className="gui-nav">
        <strong className="mono">~/{profile.user}</strong>
        <button type="button" className="gui-back" onClick={onTerminal}>
          <span className="c-green">&gt;_</span> voltar ao terminal
        </button>
      </nav>
      <section className="gui-hero">
        <p className="gui-label">{profile.role}</p>
        <h1>{profile.name}</h1>
        <p className="gui-muted">{profile.stack.join(", ")}. {profile.availability}.</p>
      </section>
      {projetos?.type === "dir" && (
        <section className="gui-grid">
          {projetos.children.filter((c) => c.type === "dir").map((p) => (
            <article key={p.name} className="gui-card">
              <h2>{p.name}</h2>
              <p className="gui-muted">{p.type === "dir" ? p.description : ""}</p>
              <code className="mono gui-muted">$ cd projetos/{p.name}</code>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
