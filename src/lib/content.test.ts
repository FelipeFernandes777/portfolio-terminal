import { describe, expect, it } from "vitest";
import { allDirPaths, getNode } from "../terminal/fs";
import { parseBlocks } from "../terminal/markdown";
import type { DirNode } from "../terminal/types";
import { localPath, localizedUrl } from "../i18n/locale";
import { getTree } from "./content";

function files(dir: DirNode, prefix = ""): string[] {
  return dir.children.flatMap((node): string[] => node.type === "dir"
    ? files(node, prefix + node.name + "/")
    : [prefix + node.name]).sort();
}

function quotes(root: DirNode) {
  const index = getNode(root, ["indicacoes", "README.md"]);
  if (index?.type !== "file") throw new Error("Índice de indicações ausente");
  return parseBlocks(index.content).filter((block) => block.kind === "quote");
}

describe("integração das árvores por idioma", () => {
  const pt = getTree();
  const en = getTree("en");

  it("mantém as árvores separadas, com as mesmas pastas, arquivos e links", () => {
    expect(getNode(pt, ["en"])).toBeNull();
    expect(allDirPaths(en)).toEqual(allDirPaths(pt));
    expect(files(en)).toEqual(files(pt));
    expect(getNode(en, ["sobre"])).not.toEqual(getNode(pt, ["sobre"]));
  });

  it("mantém o caminho virtual ao trocar de idioma", () => {
    for (const path of [[], ...allDirPaths(pt)]) {
      expect(localizedUrl(path, "en")).toBe("/en" + localizedUrl(path, "pt"));
      expect(localPath(localizedUrl(path, "en"))).toEqual(path);
      expect(localPath(localizedUrl(path, "pt"))).toEqual(path);
    }
  });

  it("preserva cada depoimento antes da tradução identificada", () => {
    const original = quotes(pt);
    const translated = quotes(en);
    expect(original.length).toBeGreaterThan(0);
    expect(translated.map((q) => q.name)).toEqual(original.map((q) => q.name));
    original.forEach(({ paragraphs }, i) => {
      const parts = translated[i].paragraphs;
      expect(parts.slice(0, paragraphs.length)).toEqual(paragraphs);
      expect(parts[paragraphs.length]).toBe("**Translated from Portuguese**");
      expect(parts.length).toBeGreaterThan(paragraphs.length + 1);
    });
  });
});
