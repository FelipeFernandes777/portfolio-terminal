import { describe, expect, it } from "vitest";
import { mdToLines } from "../markdown";

describe("mdToLines", () => {
  it("destaca títulos e remove somente as linhas vazias finais", () => {
    expect(mdToLines("# Projeto\r\n\r\n### Resultado\r\n\r\n")).toEqual([
      [{ text: "# Projeto", color: "purple", bold: true }],
      [],
      [{ text: "### Resultado", color: "purple", bold: true }],
    ]);
  });

  it("distingue destaques, código, links externos e comandos clicáveis", () => {
    const [line] = mdToLines("**API** `GET` [site](https://example.org) [ler](cmd:cat guia.md)");
    expect(line).toEqual([
      { text: "API", color: "green", bold: true },
      { text: " ", color: "text" },
      { text: "GET", color: "blue" },
      { text: " ", color: "text" },
      { text: "site", color: "cyan", underline: true, href: "https://example.org" },
      { text: " ", color: "text" },
      { text: "ler", color: "blue", underline: true, cmd: "cat guia.md" },
    ]);
  });

  it("preserva recuo, linhas vazias e Markdown literal dentro de blocos", () => {
    expect(mdToLines("```\n  **literal**\n\n# texto\n```\n**fim**")).toEqual([
      [{ text: "  **literal**", color: "muted" }],
      [{ text: " ", color: "muted" }],
      [{ text: "# texto", color: "muted" }],
      [{ text: "fim", color: "green", bold: true }],
    ]);
  });

  it("colore as caixas de um diagrama e preserva as conexões", () => {
    expect(mdToLines("```diagram\n[API] -> [DB]\n```")).toEqual([[
      { text: " API ", color: "cyan" },
      { text: " -> ", color: "muted" },
      { text: " DB ", color: "green" },
    ]]);
  });

  it("sinaliza as duas formas de conteúdo pendente", () => {
    expect(mdToLines("[pendente] data\n[a escrever] resultado")).toEqual([
      [{ text: "[pendente] data", color: "yellow" }],
      [{ text: "[a escrever] resultado", color: "yellow" }],
    ]);
  });
});
