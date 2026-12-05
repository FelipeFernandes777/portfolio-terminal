import { publicHref } from "@/lib/paths";
import { useLanguage } from "@/i18n/client";
import { Fragment, type ReactNode } from "react";
import { diagramLine, inline, parseBlocks, translationMarker, type Quote } from "@/terminal/markdown";
import { Screenshot } from "../Screenshot";
import { Badge, BarRow } from "../MarkdownParts";

interface Props {
  source: string;
  onCommand: (command: string) => void;
  headingOffset?: number;
}

const heading = /^(#{1,4})\s+(.+)$/;
const pending = /^\s*\[(pendente|a escrever|todo)\]/i;
const listItem = /^\s*([-*]|\d+\.)\s+(.*)$/;
const headings = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;

function CommandButton({ cmd, text, onCommand }: { cmd: string; text: string; onCommand: Props["onCommand"] }) {
  const { t } = useLanguage();
  return <button type="button" title={`${t.openTerminal} — ${cmd}`} onClick={() => onCommand(cmd)}>{text}</button>;
}

function renderInline(text: string, onCommand: Props["onCommand"]) {
  return inline(text).map(({ text, cmd, href, bold, italic, badge, color }, i) => {
    if (cmd) return <CommandButton key={i} cmd={cmd} text={text} onCommand={onCommand} />;
    if (href) return <a key={i} href={publicHref(href)}>{text}</a>;
    if (badge) return <Badge key={i} text={text} color={color} />;
    if (italic) return <em key={i}>{text}</em>;
    if (bold) return <strong key={i}>{text}</strong>;
    if (color === "blue") return <code key={i}>{text}</code>;
    return text;
  });
}

export function linkedinSource(source: string) {
  return inline(source).find((seg) => seg.text === "LinkedIn" && seg.href)?.href;
}

export function QuoteCard({ quote, linkedin, onCommand }: {
  quote: Quote;
  linkedin?: string;
  onCommand: Props["onCommand"];
}) {
  const { t } = useLanguage();
  const translated = quote.paragraphs.indexOf(translationMarker);
  return (
    <figure className="gui-recommendation">
      <span className="block-icon" aria-hidden="true">“</span>
      <blockquote cite={linkedin}>
        {quote.paragraphs.map((paragraph, i) => <p key={i} lang={i < translated ? "pt-BR" : undefined} className={i === translated ? "translation-label" : undefined}>{renderInline(paragraph, onCommand)}</p>)}
      </blockquote>
      <figcaption>
        <strong>— {quote.name}</strong>
        <span className="gui-muted">{quote.details}</span>
        {linkedin && <a href={linkedin} aria-label={`${t.linkedin} — ${quote.name}`}>{t.linkedin} ↗</a>}
      </figcaption>
    </figure>
  );
}

function textBlocks(lines: string[], onCommand: Props["onCommand"], headingOffset: number) {
  const render = (text: string) => renderInline(text, onCommand);
  const blocks: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const start = i;
    const line = lines[i++];
    if (!line.trim()) continue;

    const title = line.match(heading);
    if (title) {
      const Tag = headings[Math.min(title[1].length + headingOffset, 6) - 1];
      blocks.push(<Tag key={start}>{render(title[2])}</Tag>);
      continue;
    }

    if (pending.test(line)) {
      blocks.push(<p key={start} className="gui-pending">{render(line)}</p>);
      continue;
    }

    const first = line.match(listItem);
    if (first) {
      const ordered = first[1].endsWith(".");
      const items = [<li key={start}>{render(first[2])}</li>];
      while (i < lines.length) {
        const item = lines[i].match(listItem);
        if (!item || item[1].endsWith(".") !== ordered) break;
        items.push(<li key={i}>{render(item[2])}</li>);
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
      blocks.push(<blockquote key={start}><p>{render(quote.join(" "))}</p></blockquote>);
      continue;
    }

    const paragraph = [line];
    while (i < lines.length) {
      const next = lines[i];
      if (!next.trim() || next.startsWith(">")) break;
      if (heading.test(next) || pending.test(next) || listItem.test(next)) break;
      paragraph.push(next);
      i++;
    }
    blocks.push(<p key={start}>{render(paragraph.join(" "))}</p>);
  }

  return blocks;
}

export function Markdown({ source, onCommand, headingOffset = 0 }: Props) {
  const { lang } = useLanguage();
  const blocks = parseBlocks(source, lang);
  const linkedin = blocks.some((block) => block.kind === "quote") ? linkedinSource(source) : undefined;
  return (
    <div className="gui-markdown">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case "text":
            return <Fragment key={i}>{textBlocks(block.lines, onCommand, headingOffset)}</Fragment>;
          case "code":
            return (
              <pre key={i} tabIndex={0}>
                <code>{block.language === "diagram" ? block.lines.map((line, j) => (
                  <span key={j}>
                    {j > 0 && "\n"}
                    {diagramLine(line).map((seg, k) => <span key={k} className={`c-${seg.color ?? "text"}`}>{seg.text}</span>)}
                  </span>
                )) : block.lines.join("\n")}</code>
              </pre>
            );
          case "image":
            return <Screenshot key={i} src={block.src} caption={block.caption} />;
          case "quote":
            return <QuoteCard key={i} quote={block} linkedin={linkedin} onCommand={onCommand} />;
          case "callout":
            return (
              <aside key={i} className={`callout tone-${block.color}`}>
                <span className="block-icon" aria-hidden="true">{block.icon}</span>
                {renderInline(block.text, onCommand)}
              </aside>
            );
          case "bars":
            return <div className="gui-bars" key={i}>{block.rows.map((row, j) => <BarRow key={j} {...row} />)}</div>;
        }
      })}
    </div>
  );
}
