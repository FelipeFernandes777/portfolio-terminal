import { getTree } from "@/lib/content";
import { headingFor } from "@/lib/metadata";
import { preview } from "@/lib/preview";
import { getDir } from "@/terminal/fs";

// Arquivos com extensão para hosts estáticos que inferem o tipo MIME pelo nome.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  const projects = getDir(getTree(), ["projetos"])?.children.filter((node) => node.type === "dir") ?? [];
  return ["portfolio", ...projects.map((node) => node.name)].flatMap((name) => [
    { file: `${name}.png` }, { file: `en-${name}.png` },
  ]);
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const file = (await params).file;
  const lang = file.startsWith("en-") ? "en" : "pt";
  const project = file.replace(/^en-/, "").replace(/\.png$/, "");
  return preview(project === "portfolio" ? undefined : headingFor(["projetos", project], lang) ?? project, lang);
}
