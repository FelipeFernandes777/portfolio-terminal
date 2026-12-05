import type { ReactNode } from "react";
import { inline, mdToLines } from "@/terminal/markdown";

interface Props {
  source: string;
  onCommand: (command: string) => void;
  headingOffset?: number;
}

const heading = /^(#{1,4})\s+(.+)$/;
const pending = /^\s*\[(pendente|a escrever|todo)\]/i;
const listItem = /^\s*([-*]|\d+\.)\s+(.*)$/;
const fence = /^\s*```(\w*)/;
const headings = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;

function Diagram({ lines }: { lines: string[] }) {
  const diagram = mdToLines(["```diagram", ...lines, "```"].join("\n"));
  return diagram.map((line, i) => (
    <span key={i}>
      {i > 0 && "\n"}
      {line.map((seg, j) => <span key={j} className={`c-${seg.color ?? "text"}`}>{seg.text}</span>)}
    </span>
  ));
}

export function Markdown({ source, onCommand, headingOffset = 0 }: Props) {
  function renderInline(text: string) {
    return inline(text).map(({ text, cmd, href, bold, color }, i) => {
      if (cmd) {
        return (
          <button key={i} type="button" title={`Executar no terminal: ${cmd}`} onClick={() => onCommand(cmd)}>
            {text}
          </button>
        );
      }
      if (href) return <a key={i} href={href}>{text}</a>;
      if (bold) return <strong key={i}>{text}</strong>;
      if (color === "blue") return <code key={i}>{text}</code>;
      return text;
    });
  }

  const lines = source.replace(/\r/g, "").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const start = i;
    const line = lines[i++];
    if (!line.trim()) continue;

    const block = line.match(fence);
    if (block) {
      const code = [];
      while (i < lines.length && !fence.test(lines[i])) code.push(lines[i++]);
      if (i < lines.length) i++;
      blocks.push(
        <pre key={start} tabIndex={0}>
          <code>{block[1] === "diagram" ? <Diagram lines={code} /> : code.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const title = line.match(heading);
    if (title) {
      const Tag = headings[Math.min(title[1].length + headingOffset, 6) - 1];
      blocks.push(<Tag key={start}>{renderInline(title[2])}</Tag>);
      continue;
    }

    if (pending.test(line)) {
      blocks.push(<p key={start} className="gui-pending">{renderInline(line)}</p>);
      continue;
    }

    const first = line.match(listItem);
    if (first) {
      const ordered = first[1].endsWith(".");
      const items = [<li key={start}>{renderInline(first[2])}</li>];
      while (i < lines.length) {
        const item = lines[i].match(listItem);
        if (!item || item[1].endsWith(".") !== ordered) break;
        items.push(<li key={i}>{renderInline(item[2])}</li>);
        i++;
      }
      if (ordered) {
        blocks.push(<ol key={start} start={parseInt(first[1], 10)}>{items}</ol>);
      } else {
        blocks.push(<ul key={start}>{items}</ul>);
      }
      continue;
    }

    if (line.startsWith(">")) {
      const quote = [line.slice(1).trim()];
      while (lines[i]?.startsWith(">")) quote.push(lines[i++].slice(1).trim());
      blocks.push(<blockquote key={start}><p>{renderInline(quote.join(" "))}</p></blockquote>);
      continue;
    }

    const paragraph = [line];
    while (i < lines.length) {
      const next = lines[i];
      if (!next.trim() || next.startsWith(">")) break;
      if (fence.test(next) || heading.test(next) || pending.test(next) || listItem.test(next)) break;
      paragraph.push(next);
      i++;
    }
    blocks.push(<p key={start}>{renderInline(paragraph.join(" "))}</p>);
  }

  return <div className="gui-markdown">{blocks}</div>;
}
