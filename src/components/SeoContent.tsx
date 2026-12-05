// Versão em HTML puro do conteúdo da pasta atual. Fica escondida visualmente,
// mas é lida por buscadores e leitores de tela (o terminal é desenhado no cliente).
import { publicHref } from "@/lib/paths";
import Link from "next/link";
import { profileFor } from "@/i18n/profile";
import { copy } from "@/i18n";
import { localizedUrl, type Lang } from "@/i18n/locale";
import { getDir, pathLabel } from "@/terminal/fs";
import type { DirNode, Path } from "@/terminal/types";

export function SeoContent({ root, path, lang }: { root: DirNode; path: Path; lang: Lang }) {
  const profile = profileFor(lang);
  const t = copy(lang);
  const dir = getDir(root, path);
  if (!dir) return null;
  const readme = dir.children.find((c) => c.type === "file" && c.name === "README.md");
  return (
    <div className="sr-only">
      <h1>
        {profile.name} — {profile.role}
      </h1>
      <p>
        {profile.stack.join(", ")}. {profile.availability}.
      </p>
      <nav aria-label={`${t.contents} ${pathLabel(path)}`}>
        <ul>
          {path.length > 0 && (
            <li>
              <Link href={localizedUrl(path.slice(0, -1), lang)}>{t.back}</Link>
            </li>
          )}
          {dir.children.map((c) => (
            <li key={c.name}>
              {c.type === "dir" ? (
                <Link href={localizedUrl([...path, c.name], lang)}>
                  {c.name}
                  {c.description ? ` — ${c.description}` : ""}
                </Link>
              ) : c.type === "link" ? (
                <a href={publicHref(c.href)}>{c.name}</a>
              ) : (
                c.name
              )}
            </li>
          ))}
        </ul>
      </nav>
      {readme && readme.type === "file" && <article style={{ whiteSpace: "pre-wrap" }}>{readme.content}</article>}
    </div>
  );
}
