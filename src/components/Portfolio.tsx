import type { Lang } from "@/i18n/locale";
import { getTree } from "@/lib/content";
import type { Path } from "@/terminal/types";
import { SeoContent } from "./SeoContent";
import { TerminalApp } from "./TerminalApp";

export function Portfolio({ path, lang }: { path: Path; lang: Lang }) {
  const root = getTree(lang);
  return (
    <>
      <TerminalApp root={root} lang={lang} />
      <SeoContent root={root} path={path} lang={lang} />
    </>
  );
}
