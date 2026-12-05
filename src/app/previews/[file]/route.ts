import { getTree } from "@/lib/content";
import { headingFor } from "@/lib/metadata";
import { preview } from "@/lib/preview";
import { getDir } from "@/terminal/fs";

// Arquivos com extensão para hosts estáticos que inferem o tipo MIME pelo nome.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  const projects = getDir(getTree(), ["projetos"])?.children.filter((node) => node.type === "dir") ?? [];
  return ["portfolio", ...projects.map((node) => node.name)].map((name) => ({ file: `${name}.png` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const project = (await params).file.replace(/\.png$/, "");
  return preview(project === "portfolio" ? undefined : headingFor(["projetos", project]) ?? project);
}
