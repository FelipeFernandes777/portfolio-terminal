// Versão em HTML puro do conteúdo da pasta atual. Fica escondida visualmente,
// mas é lida por buscadores e leitores de tela (o terminal é desenhado no cliente).
import Link from "next/link";
import { profile } from "@/config/profile";
import { getDir, pathLabel, pathUrl } from "@/terminal/fs";
import type { DirNode, Path } from "@/terminal/types";

export function SeoContent({ root, path }: { root: DirNode; path: Path }) {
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
      <nav aria-label={`Conteúdo de ${pathLabel(path)}`}>
        <ul>
          {path.length > 0 && (
            <li>
              <Link href={pathUrl(path.slice(0, -1))}>Voltar</Link>
            </li>
          )}
          {dir.children.map((c) => (
            <li key={c.name}>
              {c.type === "dir" ? (
                <Link href={pathUrl([...path, c.name])}>
                  {c.name}
                  {c.description ? ` — ${c.description}` : ""}
                </Link>
              ) : c.type === "link" ? (
                <a href={c.href}>{c.name}</a>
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
