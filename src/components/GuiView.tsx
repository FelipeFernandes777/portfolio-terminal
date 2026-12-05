"use client";

import { publicHref } from "@/lib/paths";
import { useEffect, useRef, useState } from "react";
import { LanguageSwitch, useLanguage } from "@/i18n/client";
import { htmlLang, browserUrl } from "@/i18n/locale";
import { getDir, getNode } from "@/terminal/fs";
import type { DirNode, Path } from "@/terminal/types";
import { Experience } from "./gui/Experience";
import { Markdown } from "./gui/Markdown";
import { Recommendations } from "./gui/Recommendations";
import { Project } from "./gui/Project";

interface Props {
  root: DirNode;
  onTerminal: () => void;
}

function readme(dir: DirNode) {
  const file = getNode(dir, ["README.md"]);
  return file?.type === "file" ? file.content : "";
}

function ResumeLink() {
  const { profile, t } = useLanguage();
  return <a className="gui-resume" href={publicHref(profile.resume)} download>{t.resume}</a>;
}

export function GuiView({ root, onTerminal }: Props) {
  const { lang, profile, t } = useLanguage();
  const { sections } = t;
  const view = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const projects = getDir(root, ["projetos"])?.children.filter((node) => node.type === "dir") ?? [];
  const about = getDir(root, ["sobre"]);
  const education = getDir(root, ["formacao"]);
  const stack = new Intl.ListFormat(htmlLang(lang)).format(profile.stack);

  function openTerminal(path: Path, command?: string) {
    // O terminal consome o comando uma vez, a partir da pasta do README.
    const state = command ? { terminalCommand: command } : null;
    window.history.pushState(state, "", browserUrl(path, lang));
    onTerminal();
  }

  useEffect(() => {
    if (!view.current || !window.IntersectionObserver) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("gui-enter");
        observer.unobserve(entry.target);
      }
    });
    view.current.querySelectorAll("section").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="gui" id="inicio" ref={view}>
      <nav className="gui-nav" aria-label={t.nav}>
        <a className="gui-home" href="#inicio">~/{profile.user}</a>
        <div className="gui-links">
          {Object.entries(sections).map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
        </div>
        <div className="gui-nav-actions">
          <LanguageSwitch />
          <button type="button" className="gui-back" onClick={onTerminal}>
            <span className="c-green" aria-hidden="true">&gt;_ </span>{t.backTerminal}
          </button>
        </div>
      </nav>

      <section className="gui-hero" aria-labelledby="nome">
        <p className="gui-label">{profile.role}</p>
        <h1 id="nome">{profile.name}</h1>
        <p className="gui-muted">{stack}. {profile.location} · {profile.availability}.</p>
        <div className="gui-actions">
          <ResumeLink />
          {profile.email && <a href={`mailto:${profile.email}`}>{t.talk}</a>}
        </div>
      </section>

      <section id="projetos" aria-labelledby="titulo-projetos">
        <h2 id="titulo-projetos" className="sr-only">{sections.projetos}</h2>
        <div className="gui-grid">
          {projects.map((project) => (
            <Project
              key={project.name}
              project={project}
              source={readme(project)}
              open={selected === project.name}
              onToggle={() => setSelected(selected === project.name ? null : project.name)}
              openTerminal={openTerminal}
            />
          ))}
        </div>
      </section>

      <section id="sobre" className="gui-section">
        <h2>{sections.sobre}</h2>
        {about && (
          <Markdown
            source={readme(about)}
            headingOffset={2}
            onCommand={(cmd) => openTerminal(["sobre"], cmd)}
          />
        )}
      </section>

      <section id="experiencia" className="gui-section">
        <h2>{sections.experiencia}</h2>
        <ol className="gui-timeline">
          {profile.timeline.map((item) => (
            <Experience
              key={item.hash}
              item={item}
              root={root}
              onCommand={(cmd) => openTerminal(["experiencia"], cmd)}
            />
          ))}
        </ol>
      </section>

      <section id="indicacoes" className="gui-section gui-recommendations">
        <Recommendations root={root} title={sections.indicacoes} onCommand={(cmd) => openTerminal(["indicacoes"], cmd)} />
      </section>

      <section id="formacao" className="gui-section">
        <h2>{sections.formacao}</h2>
        {education && (
          <Markdown
            source={readme(education)}
            headingOffset={2}
            onCommand={(cmd) => openTerminal(["formacao"], cmd)}
          />
        )}
      </section>

      <section id="contato" className="gui-section">
        <h2>{sections.contato}</h2>
        <div className="gui-contact">
          {profile.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
          {profile.linkedin && <a href={profile.linkedin}>LinkedIn</a>}
          {profile.github && <a href={profile.github}>GitHub</a>}
          <ResumeLink />
        </div>
      </section>
    </div>
  );
}
