import { getTree } from "@/lib/content";
import type { Path } from "@/terminal/types";
import { SeoContent } from "./SeoContent";
import { TerminalApp } from "./TerminalApp";

export function Portfolio({ path }: { path: Path }) {
  const root = getTree();
  return (
    <>
      <TerminalApp root={root} />
      <SeoContent root={root} path={path} />
    </>
  );
}
