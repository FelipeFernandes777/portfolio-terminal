import { getNode } from "@/terminal/fs";
import { parseBlocks } from "@/terminal/markdown";
import type { DirNode } from "@/terminal/types";
import { linkedinSource, QuoteCard } from "./Markdown";

export function Recommendations({ root, onCommand }: { root: DirNode; onCommand: (command: string) => void }) {
  const index = getNode(root, ["indicacoes", "README.md"]);
  if (index?.type !== "file") return null;
  const quotes = parseBlocks(index.content).filter((block) => block.kind === "quote");
  const linkedin = linkedinSource(index.content);

  return (
    <div className="gui-recommendation-grid">
      {quotes.map((quote, i) => (
        <QuoteCard key={i} quote={quote} linkedin={linkedin} onCommand={onCommand} />
      ))}
    </div>
  );
}
