import { describe, expect, it } from "vitest";
import { closest } from "../suggest";

describe("closest", () => {
  const folders = ["sobre", "Projetos", "contato"];

  it("corrige um erro de digitação e mantém a grafia do candidato", () => {
    expect(closest("PROJTOS", folders)).toBe("Projetos");
  });

  it("reconhece um prefixo mesmo quando faltam várias letras", () => {
    expect(closest("pr", folders)).toBe("Projetos");
  });

  it("descarta candidatos distantes e aceita uma lista vazia", () => {
    expect(closest("calendario", folders)).toBeNull();
    expect(closest("sobre", [])).toBeNull();
  });
});
