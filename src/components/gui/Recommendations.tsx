import { useId, useState } from "react";
import { getNode, resolvePath } from "@/terminal/fs";
import { inline } from "@/terminal/markdown";
import type { DirNode } from "@/terminal/types";
import { Markdown } from "./Markdown";

interface Recommendation {
  file: string;
  name: string;
  details: string;
  excerpt: string;
  body: string;
  linkedin?: string;
}

function linkedinLink(source: string) {
  return inline(source).find((seg) => seg.text === "LinkedIn" && seg.href)?.href;
}

function readRecommendations(root: DirNode): Recommendation[] {
  const folder = ["indicacoes"];
  const index = getNode(root, [...folder, "README.md"]);
  if (index?.type !== "file") return [];

  // O índice define a ordem, o nome e o trecho. Cada comando aponta para o texto completo.
  const linkedin = linkedinLink(index.content);
  const cards: Recommendation[] = [];
  for (const entry of index.content.split(/(?=^[-*] )/m)) {
    const author = inline(entry).find((seg) => seg.cmd?.startsWith("cat "));
    const excerpt = entry.match(/“[^”]+”/)?.[0];
    if (!author?.cmd || !excerpt) continue;
    const file = getNode(root, resolvePath(folder, author.cmd.slice(4)));
    if (file?.type !== "file") continue;

    const [, details, ...lines] = file.content.trimEnd().replace(/\r/g, "").split("\n");
    const sourceLink = linkedinLink(lines.at(-1) ?? "");
    if (sourceLink) lines.pop();
    const body = lines.map((line) => line.replace(/^> ?/, "")).join("\n").trim();
    cards.push({
      file: file.name,
      name: author.text,
      details,
      excerpt,
      body,
      linkedin: sourceLink ?? linkedin,
    });
  }
  return cards;
}

type CommandHandler = (command: string) => void;

function RecommendationCard({ item, onCommand }: { item: Recommendation; onCommand: CommandHandler }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <article className="gui-recommendation">
      <header>
        <h3>{item.name}</h3>
        <p className="gui-muted">{item.details}</p>
      </header>
      <blockquote>{item.excerpt}</blockquote>
      <div className="gui-recommendation-actions">
        <button
          type="button"
          className="gui-toggle"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          {open ? "Recolher" : "Ler completa"}
          <span className="sr-only">, indicação de {item.name}</span>
        </button>
        {item.linkedin && <a href={item.linkedin}>Ver no LinkedIn</a>}
      </div>
      <blockquote id={id} hidden={!open} cite={item.linkedin}>
        {open && <Markdown source={item.body} onCommand={onCommand} headingOffset={3} />}
      </blockquote>
    </article>
  );
}

export function Recommendations({ root, onCommand }: { root: DirNode; onCommand: CommandHandler }) {
  return (
    <div className="gui-recommendation-grid">
      {readRecommendations(root).map((item) => (
        <RecommendationCard key={item.file} item={item} onCommand={onCommand} />
      ))}
    </div>
  );
}
