import type { Metadata } from "next";
import { Portfolio } from "@/components/Portfolio";
import { pageMetadata } from "@/lib/metadata";
import { getTree } from "@/lib/content";
import { allDirPaths } from "@/terminal/fs";

type Params = { path: string[] };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return allDirPaths(getTree()).map((path) => ({ path }));
}

const decode = (p: string[]) => p.map((s) => decodeURIComponent(s));

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  return pageMetadata(decode((await params).path));
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const path = decode((await params).path);
  return <Portfolio path={path} />;
}
