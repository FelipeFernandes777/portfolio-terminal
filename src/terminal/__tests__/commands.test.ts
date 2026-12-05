import { describe, expect, it } from "vitest";
import { banner } from "../../config/banner";
import { profile } from "../../config/profile";
import { complete, runCommand, suggestionsFor, type Ctx } from "../commands";
import type { DirNode, Path } from "../types";

const root: DirNode = {
  type: "dir",
  name: "~",
  children: [
    { type: "link", name: "guia.pdf", href: "/guia.pdf", download: true },
    { type: "file", name: "notas.txt", content: "Notas" },
    {
      type: "dir",
      name: "projetos",
      description: "Exemplos",
      children: [
        {
          type: "dir",
          name: "api-web",
          children: [{ type: "file", name: "README.md", content: "# API" }],
        },
        { type: "dir", name: "api-cli", children: [] },
        { type: "file", name: "api.txt", content: "Índice" },
      ],
    },
  ],
};

function context(cwd: Path = []): Ctx {
  return { root, cwd, prevCwd: null, history: [], profile };
}

describe("runCommand", () => {
  it("banner reapresenta a arte, o usuário, o cargo e as tecnologias do perfil", () => {
    const ctx = context();
    const [art, summary] = runCommand("banner", ctx).lines!;
    expect(art).toEqual([{ text: banner.join("\n"), block: "banner" }, { text: `${profile.user}@${profile.host}` }]);
    expect(summary[0].text).toBe(profile.role);
    expect(summary.filter((seg) => seg.badge).map((seg) => seg.text)).toEqual(profile.stack);
    expect(runCommand("whoami", ctx).lines).toContainEqual(summary);
    expect(runCommand("help", ctx).lines?.flat().some((seg) => seg.cmd === "banner")).toBe(true);
    expect(complete("bann", ctx).value).toBe("banner ");
  });

  it.each(["open guia.pdf", "cat guia.pdf"])("sinaliza a solicitação de download em %s", (cmd) => {
    const result = runCommand(cmd, context());
    expect(result.open).toEqual({ href: "/guia.pdf", download: true });
    expect(result.lines?.[0][0]).toMatchObject({ color: "green", text: expect.stringMatching(/^✔ .*guia\.pdf/) });
  });

  it("ls ordena pastas, arquivos e links e oferece a ação de cada item", () => {
    const { lines } = runCommand("ls", context());
    const actions = lines?.[0].filter((seg) => seg.cmd);
    expect(actions).toMatchObject([
      { text: "projetos/", cmd: "cd projetos", underline: true },
      { text: "notas.txt", cmd: "cat notas.txt", underline: true },
      { text: "guia.pdf", cmd: "open guia.pdf", underline: true },
    ]);
  });

  it("ls -l mostra permissões, descrição da pasta e indicação de download", () => {
    const { lines } = runCommand("ls -l", context());
    const rows = lines?.map((line) => line.map((seg) => seg.text).join("").trim().replace(/\s+/g, " "));
    expect(rows).toEqual([
      "drwxr-xr-x projetos/ Exemplos",
      "-rw-r--r-- notas.txt",
      "lrwxr-xr-x guia.pdf -> download",
    ]);
  });

  it("cd entra em uma subpasta e cd .. volta ao nível anterior", () => {
    expect(runCommand("cd api-web", context(["projetos"]))).toMatchObject({
      cwd: ["projetos", "api-web"],
      lines: [[{ text: "README.md", cmd: "cat README.md", underline: true }]],
    });
    expect(runCommand("cd ..", context(["projetos", "api-web"]))).toMatchObject({ cwd: ["projetos"] });
  });

  it.each([
    ["cd projetos/api-wb", "cd projetos/api-web"],
    ["cat projetos/api-web", "cat projetos/api-web/README.md"],
    ["cat projetos/api-cli", "ls projetos/api-cli"],
    ["catt notas.txt", "cat notas.txt"],
  ])("oferece uma correção clicável e executável para %s", (input, correction) => {
    const result = runCommand(input, context());
    expect(result.error).toBe(true);
    expect(result.lines?.[0][0]).toMatchObject({ color: "red", text: expect.stringMatching(/^✖ /) });
    expect(result.cwd).toBeUndefined();
    const action = result.lines?.flat().find((seg) => seg.cmd);
    expect(action).toMatchObject({ text: correction, cmd: correction, underline: true });
    expect(runCommand(correction, context()).error).toBeUndefined();
  });
});

describe("atalhos do portfólio", () => {
  const portfolio: DirNode = {
    type: "dir",
    name: "~",
    children: [
      ...["projetos", "sobre", "experiencia"].map((name): DirNode => ({ type: "dir", name, children: [] })),
      {
        type: "dir",
        name: "indicacoes",
        children: [
          { type: "file", name: "README.md", content: "[Ler](cmd:cat ~/indicacoes/exemplo.md)" },
          { type: "file", name: "exemplo.md", content: "Texto completo" },
        ],
      },
      { type: "link", name: "curriculo.pdf", href: "/curriculo.pdf", download: true },
    ],
  };
  const ctx = { ...context(["sobre"]), root: portfolio };

  it.each(["indicacoes", "recomendacoes"])("%s abre o índice e permite ler o texto de outra pasta", (alias) => {
    const result = runCommand(alias, ctx);
    expect(result).toEqual(runCommand("cat ~/indicacoes/README.md", ctx));
    const command = result.lines![0][0].cmd!;
    expect(runCommand(command, ctx).lines?.[0][0].text).toBe("Texto completo");
  });

  it.each(["indicacoes", "recomendacoes"])("%s mostra o índice inteiro, na ordem e sem depender de arquivos individuais", (alias) => {
    const content = [
      "# Indicações", "> [!destaque] Em destaque",
      ":::quote A | Equipe", "Primeiro parágrafo.", "", "Segundo parágrafo.", ":::",
      ":::quote B | Projeto", "Última indicação.", ":::",
    ].join("\n");
    const root: DirNode = {
      type: "dir", name: "~", children: [{
        type: "dir", name: "indicacoes", children: [{ type: "file", name: "README.md", content }],
      }],
    };
    const { lines } = runCommand(alias, { ...ctx, root });
    expect(lines?.map(([first]) => first.block)).toEqual(["title", "callout", "quote", "quote"]);
    const text = lines?.flat().map((seg) => seg.text).join("");
    expect(text).toContain("Primeiro parágrafo.\n\nSegundo parágrafo.\n\n— A");
    expect(text).toContain("Última indicação.\n\n— B");
  });

  it("curriculo usa o download da raiz", () => {
    expect(runCommand("curriculo", ctx).open).toEqual({ href: "/curriculo.pdf", download: true });
  });

  it.each(["linkedin", "github"] as const)("%s usa o perfil atual e trata o link vazio", (name) => {
    const href = "https://example.org/perfil";
    const custom = { ...ctx, profile: { ...profile, [name]: href } };
    expect(runCommand(name, custom).open).toEqual({ href });
    const empty = runCommand(name, { ...ctx, profile: { ...profile, [name]: "" } });
    expect(empty.error).toBe(true);
    expect(empty.open).toBeUndefined();
  });

  it("oferece os atalhos no Tab e inclui indicações e currículo nas cinco sugestões da raiz", () => {
    expect(complete("recom", ctx).value).toBe("recomendacoes ");
    expect(complete("link", ctx).value).toBe("linkedin ");
    const suggestions = suggestionsFor(portfolio, []);
    expect(suggestions).toHaveLength(5);
    expect(suggestions).toContain("cd indicacoes");
    expect(suggestions).toContain("open curriculo.pdf");
  });
});

describe("idioma", () => {
  it.each(["en", "pt"] as const)("lang %s solicita a troca sem alterar a pasta", (lang) => {
    const result = runCommand(`lang ${lang}`, context(["projetos"]));
    expect(result.lang).toBe(lang);
    expect(result.cwd).toBeUndefined();
    expect(result.error).toBeUndefined();
  });

  it("orienta em inglês quando o idioma é inválido e completa os argumentos", () => {
    const ctx = { ...context(), lang: "en" as const };
    for (const cmd of ["lang", "lang fr", "lang en pt"]) {
      const result = runCommand(cmd, ctx);
      expect(result.error).toBe(true);
      expect(result.lang).toBeUndefined();
      expect(result.lines?.[0][0].text).toContain("Use lang en or lang pt");
    }
    expect(complete("lang e", ctx).value).toBe("lang en ");
    expect(complete("lang ", ctx).options).toEqual(["en", "pt"]);
    expect(runCommand("help", ctx).lines?.flat().map((s) => s.text)).toContain("NAVIGATION");
    expect(runCommand("contact", ctx).contact).toBe(true);
    expect(runCommand("cat", ctx).lines?.[0][0].text).toContain("specify a file");
  });
});

describe("complete", () => {
  it.each(["cd ", "ls ", "ls -l ", "tree "])("%s completa somente pastas", (input) => {
    expect(complete(input, context())).toEqual({ value: input + "projetos/" });
  });

  it("tree usa a pasta completada e mantém os comandos relativos à pasta atual", () => {
    const { value } = complete("tree pro", context());
    const result = runCommand(value, context());
    expect(result.lines?.[0][0].text).toBe("~/projetos");
    expect(result.lines?.flat()).toContainEqual(expect.objectContaining({ cmd: "cd projetos/api-web" }));
  });

  it("cat oferece pastas, Markdown e texto, inclusive depois de outro arquivo", () => {
    expect(complete("cat ", context()).options).toEqual(["notas.txt", "projetos/"]);
    expect(complete("cat notas.txt projetos/api-web/R", context()).value).toBe("cat notas.txt projetos/api-web/README.md ");
    expect(complete("cat guia", context()).value).toBe("cat guia");
  });

  it("open inclui links da raiz em subpastas e respeita caminhos explícitos", () => {
    const ctx = context(["projetos"]);
    expect(complete("open ", ctx).options).toEqual(["api-web/", "api-cli/", "api.txt", "guia.pdf"]);
    const { value } = complete("open gu", ctx);
    expect(value).toBe("open guia.pdf ");
    expect(runCommand(value, ctx).open).toEqual({ href: "/guia.pdf", download: true });
    expect(complete("open ./gu", ctx)).toEqual({ value: "open ./gu" });
    expect(complete("open ~/gu", ctx)).toEqual({ value: "open ~/guia.pdf " });
  });

  it.each([
    ["git ", "git log "],
    ["git lo", "git log "],
    ["kubectl ", "kubectl get pods "],
    ["kubectl g", "kubectl get pods "],
    ["kubectl get p", "kubectl get pods "],
    ["kubectl get pods ", "kubectl get pods "],
    ["git outro ", "git outro "],
    ["echo pro", "echo pro"],
  ])("completa os argumentos de %j", (input, expected) => {
    expect(complete(input, context())).toEqual({ value: expected });
  });

  it("completa um comando único e lista alternativas para um prefixo ambíguo", () => {
    expect(complete("who", context())).toEqual({ value: "whoami " });
    expect(complete("h", context())).toEqual({ value: "h", options: ["help", "history"] });
  });

  it("restringe cd a pastas e estende o prefixo comum mantendo o caminho", () => {
    expect(complete("cd projetos/a", context())).toEqual({
      value: "cd projetos/api-",
      options: ["api-web/", "api-cli/"],
    });
    expect(complete("cd api-w", context(["projetos"]))).toEqual({ value: "cd api-web/" });
  });

  it("completa arquivos relativos à pasta atual e mantém entradas sem correspondência", () => {
    const ctx = context(["projetos"]);
    expect(complete("cat api-web/RE", ctx)).toEqual({ value: "cat api-web/README.md " });
    expect(complete("cat ausente/x", ctx)).toEqual({ value: "cat ausente/x" });
  });
});
