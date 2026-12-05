import { Portfolio } from "@/components/Portfolio";
import { getTree } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { allDirPaths } from "@/terminal/fs";

const lang = "en";
type Props = { params: Promise<{ path?: string[] }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return [[], ...allDirPaths(getTree(lang))].map((path) => ({ path }));
}

export async function generateMetadata({ params }: Props) {
  return pageMetadata((await params).path ?? [], lang);
}

export default async function Page({ params }: Props) {
  return <Portfolio path={(await params).path ?? []} lang={lang} />;
}
