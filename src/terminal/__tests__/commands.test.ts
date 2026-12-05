import { describe, expect, it } from "vitest";
import { profile } from "../../config/profile";
import { complete, runCommand, type Ctx } from "../commands";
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
    expect(result.cwd).toBeUndefined();
    const action = result.lines?.flat().find((seg) => seg.cmd);
    expect(action).toMatchObject({ text: correction, cmd: correction, underline: true });
    expect(runCommand(correction, context()).error).toBeUndefined();
  });
});

describe("complete", () => {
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
