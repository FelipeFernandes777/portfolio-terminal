import { useLanguage } from "@/i18n/client";
import { getNode } from "@/terminal/fs";
import { parseBlocks } from "@/terminal/markdown";
import type { DirNode } from "@/terminal/types";
import { linkedinSource, QuoteCard } from "./Markdown";

interface Props {
  root: DirNode;
  title: string;
  onCommand: (command: string) => void;
}

export function Recommendations({ root, title, onCommand }: Props) {
  const { t, lang } = useLanguage();
  const index = getNode(root, ["indicacoes", "README.md"]);
  if (index?.type !== "file") return null;
  const quotes = parseBlocks(index.content, lang).filter((block) => block.kind === "quote");
  const linkedin = linkedinSource(index.content);

  return (
    <>
      <header className="gui-recommendation-heading">
        <h2>{title}</h2>
        <span>{quotes.length} {quotes.length === 1 ? t.one : t.many}</span>
      </header>
      <div className="gui-recommendation-grid">
        {quotes.map((quote, i) => (
          <QuoteCard key={i} quote={quote} linkedin={linkedin} onCommand={onCommand} />
        ))}
      </div>
    </>
  );
}
