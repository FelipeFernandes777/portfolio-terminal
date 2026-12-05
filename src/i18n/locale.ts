import { pathUrl, urlToPath } from "../terminal/fs";
import type { Path } from "../terminal/types";

export type Lang = "pt" | "en";
export const locales = ["pt", "en"] as const;
export const languageKey = "portfolio:lang";
export const htmlLang = (lang: Lang) => lang === "pt" ? "pt-BR" : "en";

export function localizedUrl(path: Path, lang: Lang) {
  return pathUrl(lang === "en" ? ["en", ...path] : path);
}

export function localPath(pathname: string): Path {
  const path = urlToPath(pathname);
  return path[0] === "en" ? path.slice(1) : path;
}
