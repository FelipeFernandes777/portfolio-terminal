import { publicHref, withoutBase } from "../lib/paths";
import { pathUrl, urlToPath } from "../terminal/fs";
import type { Path } from "../terminal/types";

export type Lang = "pt" | "en";
export const locales = ["pt", "en"] as const;
export const languageKey = "portfolio:lang";
export const htmlLang = (lang: Lang) => lang === "pt" ? "pt-BR" : "en";

export function localizedUrl(path: Path, lang: Lang) {
  return pathUrl(lang === "en" ? ["en", ...path] : path);
}

export const browserUrl = (path: Path, lang: Lang) => publicHref(localizedUrl(path, lang));

export function localPath(pathname: string): Path {
  const path = urlToPath(withoutBase(pathname));
  return path[0] === "en" ? path.slice(1) : path;
}
