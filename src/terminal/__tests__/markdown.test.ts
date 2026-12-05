import { describe, expect, it } from "vitest";
import { inline, mdToLines, parseBlocks } from "../markdown";

describe("mdToLines", () => {
  it("destaca títulos e remove somente as linhas vazias finais", () => {
    expect(mdToLines("# Indicações\r\n\r\n## Cases\r\n### Resultado\r\n\r\n")).toEqual([
      [{ text: "Indicações", color: "purple", bold: true, block: "title" }, { text: "━━━━━━━━━━", color: "purple" }],
      [],
      [{ text: "▸ Cases", color: "cyan", bold: true }],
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

describe("blocos e destaques compartilhados", () => {
  it("reconhece imagens locais com legenda e preserva exemplos literais", () => {
    const md = "![Tela inicial](/projetos/inicio.webp)";
    expect(mdToLines(md)).toEqual([[{ text: "Tela inicial", src: "/projetos/inicio.webp", block: "image" }]]);
    expect(parseBlocks("```\n" + md + "\n```")[0].kind).toBe("code");
    for (const src of ["https://example.org/x.webp", "//example.org/x.webp", "/../x.webp"]) {
      expect(parseBlocks(`![Tela](${src})`)[0].kind).toBe("text");
    }
  });

  it("mantém a citação inteira em uma linha lógica, com parágrafos, ação e assinatura", () => {
    const md = ":::quote Nome | Cargo · relação · data\r\nPrimeiro.\r\n\r\n[Segundo](cmd:help)\r\n:::\r\nFim";
    expect(parseBlocks(md)[0]).toEqual({
      kind: "quote", name: "Nome", details: "Cargo · relação · data", paragraphs: ["Primeiro.", "[Segundo](cmd:help)"],
    });
    const [quote, end] = mdToLines(md);
    expect(quote).toMatchObject([
      { block: "quote", text: "“" }, { text: "Primeiro.\n\n" }, { text: "Segundo", cmd: "help" },
      { text: "\n\n— Nome", bold: true, color: "yellow" }, { text: "\nCargo · relação · data", color: "muted" },
    ]);
    expect(end[0].text).toBe("Fim");
  });

  it("atribui uma cor estável a cada badge, inclusive com espaços", () => {
    const [java, , spring, , again] = inline("[[Java]] [[Spring Boot]] [[Java]]");
    expect(java).toMatchObject({ text: "Java", badge: true });
    expect(spring).toMatchObject({ text: "Spring Boot", badge: true });
    expect(java.color).not.toBe(spring.color);
    expect(again).toEqual(java);
  });

  it("diferencia itálico, negrito, marcadores e código literal", () => {
    expect(mdToLines("* *ênfase* **forte** `[[Java]] *literal*`")[0]).toMatchObject([
      { text: "- " }, { text: "ênfase", italic: true }, { text: " " }, { text: "forte", bold: true },
      { text: " " }, { text: "[[Java]] *literal*", color: "blue" },
    ]);
  });

  it.each([["destaque", "★", "green"], ["info", "ℹ", "blue"], ["pendente", "⚠", "yellow"]])(
    "mostra o aviso %s com ícone e formatação interna", (kind, icon, color) => {
      expect(mdToLines(`> [!${kind}] *atenção*`)[0]).toMatchObject([
        { block: "callout", text: icon, color }, { text: "atenção", italic: true },
      ]);
    },
  );

  it("dimensiona as barras de 1 a 40 colunas e formata a duração em português", () => {
    const md = "```bars\nantes | 14600 | ms\nfrio | 900 | ms\nquente | 30 | ms\n```";
    expect(mdToLines(md)).toMatchObject([
      [{ block: "bar", text: "antes" }, { text: "█".repeat(40), color: "red" }, { text: "14,6 s" }],
      [{ text: "frio" }, { text: "██", color: "yellow" }, { text: "900 ms" }],
      [{ text: "quente" }, { text: "█", color: "green" }, { text: "30 ms" }],
    ]);
  });

  it("formata os tempos em inglês quando solicitado", () => {
    expect(mdToLines("```bars\nBefore | 14600 | ms\n```", "en")[0][2].text).toBe("14.6 s");
  });

  it("compara ms com segundos e mantém a proporção exata para as barras do modo visual", () => {
    expect(parseBlocks("```bars\nA | 350 | ms\nB | 1,4 | s\n```")[0]).toMatchObject({
      kind: "bars", rows: [{ ratio: 0.25, color: "green" }, { ratio: 1, color: "red" }],
    });
    expect(mdToLines("```bars\nzero | 0 | itens\n```")[0][1].text).toBe("");
  });

  it("preserva blocos literais, barras inválidas e citações sem fechamento", () => {
    const lines = mdToLines("```\n> [!info] [[API]]\n```\n```bars\nsem valor\n```\n:::quote A | B\nOi");
    expect(lines.map((line) => line[0].text)).toEqual(["> [!info] [[API]]", "sem valor", ":::quote A | B", "Oi"]);
  });
});
