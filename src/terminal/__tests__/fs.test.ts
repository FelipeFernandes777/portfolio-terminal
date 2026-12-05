import { describe, expect, it } from "vitest";
import { relativePath, resolvePath } from "../fs";

describe("resolvePath", () => {
  it.each([
    ["", []],
    ["~", []],
    ["~/sobre", ["sobre"]],
    ["/contato/", ["contato"]],
    ["  ./docs//guia.md  ", ["projetos", "api", "docs", "guia.md"]],
    ["../web", ["projetos", "web"]],
    ["../../../sobre", ["sobre"]],
  ])("resolve %j a partir de ~/projetos/api e preserva a pasta original", (input, expected) => {
    const cwd = ["projetos", "api"];
    expect(resolvePath(cwd, input)).toEqual(expected);
    expect(cwd).toEqual(["projetos", "api"]);
  });
});

describe("relativePath", () => {
  it.each([
    [["projetos"], ["projetos"], "."],
    [[], ["projetos", "api"], "projetos/api"],
    [["projetos", "api"], ["projetos"], ".."],
    [["projetos", "api"], ["projetos", "web"], "../web"],
    [["projetos", "api"], ["sobre"], "~/sobre"],
    [["projetos", "api"], [], "~"],
  ])("gera um caminho de %j até %j que o terminal consegue resolver", (from, to, expected) => {
    const path = relativePath(from, to);
    expect(path).toBe(expected);
    expect(resolvePath(from, path)).toEqual(to);
  });
});
