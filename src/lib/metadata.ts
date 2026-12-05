import type { Metadata } from "next";
import { copy } from "@/i18n";
import { localizedUrl, type Lang } from "@/i18n/locale";
import { profileFor } from "@/i18n/profile";
import { getDir, pathLabel, pathUrl } from "@/terminal/fs";
import { mdTitle } from "@/terminal/markdown";
import { getTree } from "./content";
import { size } from "./preview";

export const metadataBase = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");

export function headingFor(path: string[], lang: Lang) {
  const readme = getDir(getTree(lang), path)?.children.find((node) => node.name === "README.md");
  return readme?.type === "file" ? mdTitle(readme.content) : null;
}

export function pageMetadata(path: string[], lang: Lang): Metadata {
  const profile = profileFor(lang);
  const title = path.length
    ? `${headingFor(path, lang) ?? pathLabel(path)} — ${profile.name}`
    : `${profile.name} — ${profile.role}`;
  const description = getDir(getTree(lang), path)?.description ??
    `${copy(lang).portfolio} ${profile.name}. ${profile.stack.join(", ")}. ${profile.availability}.`;
  const url = localizedUrl(path, lang);
  const project = path.length === 2 && path[0] === "projetos" ? path[1] : "portfolio";
  const images = [{ url: `/previews/${lang === "en" ? "en-" : ""}${project}.png`, ...size, alt: title, type: "image/png" }];
  return {
    metadataBase, title, description,
    alternates: { canonical: url, languages: { "pt-BR": pathUrl(path), en: localizedUrl(path, "en") } },
    openGraph: { type: "website", title, description, url, locale: lang === "pt" ? "pt_BR" : "en_US", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
