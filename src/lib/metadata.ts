import type { Metadata } from "next";
import { profile } from "@/config/profile";
import { getDir, pathLabel, pathUrl } from "@/terminal/fs";
import { mdTitle } from "@/terminal/markdown";
import { getTree } from "./content";
import { size } from "./preview";

export const metadataBase = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");

export function headingFor(path: string[]) {
  const readme = getDir(getTree(), path)?.children.find((node) => node.name === "README.md");
  return readme?.type === "file" ? mdTitle(readme.content) : null;
}

export function pageMetadata(path: string[]): Metadata {
  const title = path.length
    ? `${headingFor(path) ?? pathLabel(path)} — ${profile.name}`
    : `${profile.name} — ${profile.role}`;
  const description = getDir(getTree(), path)?.description ??
    `Portfólio de ${profile.name}. ${profile.stack.join(", ")}. ${profile.availability}.`;
  const url = pathUrl(path);
  const project = path.length === 2 && path[0] === "projetos" ? path[1] : "portfolio";
  const images = [{ url: `/previews/${project}.png`, ...size, alt: title, type: "image/png" }];
  return {
    title, description,
    alternates: { canonical: url, languages: { "pt-BR": url, en: `/en${url}` } },
    openGraph: { type: "website", title, description, url, locale: "pt_BR", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
