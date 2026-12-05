import { useLanguage } from "@/i18n/client";
import { useId, useState } from "react";
import type { TimelineItem } from "@/config/profile";
import { getNode } from "@/terminal/fs";
import type { DirNode } from "@/terminal/types";
import { Markdown } from "./Markdown";

interface Props {
  item: TimelineItem;
  root: DirNode;
  onCommand: (command: string) => void;
}

export function Experience({ item, root, onCommand }: Props) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const id = useId();
  const file = item.file && getNode(root, ["experiencia", item.file]);

  return (
    <li>
      <span className="gui-year">{item.year}</span>
      <p className={item.pending ? "gui-pending" : undefined}>{item.text}</p>
      {file && file.type === "file" && (
        <>
          <button
            type="button"
            className="gui-toggle"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
          >
            {open ? t.hide : t.show}
            <span className="sr-only"> — {item.year}</span>
          </button>
          <div id={id} hidden={!open} className="gui-experience-details">
            {open && <Markdown source={file.content} headingOffset={2} onCommand={onCommand} />}
          </div>
        </>
      )}
    </li>
  );
}
