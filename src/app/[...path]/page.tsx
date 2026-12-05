import type { Metadata } from "next";
import { Portfolio } from "@/components/Portfolio";
import { profile } from "@/config/profile";
import { getTree } from "@/lib/content";
import { allDirPaths, getDir, pathLabel } from "@/terminal/fs";
import { mdTitle } from "@/terminal/markdown";

type Params = { path: string[] };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return allDirPaths(getTree()).map((path) => ({ path }));
}

const decode = (p: string[]) => p.map((s) => decodeURIComponent(s));

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const path = decode((await params).path);
  const dir = getDir(getTree(), path);
  const readme = dir?.children.find((c) => c.type === "file" && c.name === "README.md");
  const heading = readme && readme.type === "file" ? mdTitle(readme.content) : null;
  return {
    title: `${heading ?? pathLabel(path)} — ${profile.name}`,
    description: dir?.description ?? `${pathLabel(path)} no portfólio de ${profile.name}`,
  };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const path = decode((await params).path);
  return <Portfolio path={path} />;
}
