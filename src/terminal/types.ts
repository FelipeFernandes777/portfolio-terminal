export type Color = "text" | "muted" | "green" | "blue" | "yellow" | "red" | "purple" | "cyan";

/** Um trecho de texto dentro de uma linha do terminal. */
export interface Seg {
  text: string;
  color?: Color;
  bold?: boolean;
  underline?: boolean;
  italic?: boolean;
  lang?: "pt-BR";
  badge?: boolean;
  /** O primeiro trecho pode indicar como apresentar o conjunto da linha. */
  src?: string;
  block?: "image" | "quote" | "callout" | "bar" | "title" | "banner" | "profile" | "tip";
  /** Clicar no trecho digita e executa este comando. */
  cmd?: string;
  /** Clicar abre este link. */
  href?: string;
  download?: boolean;
}

export type Line = Seg[];

export interface DirNode {
  type: "dir";
  name: string;
  description?: string;
  children: FsNode[];
}

export interface FileNode {
  type: "file";
  name: string;
  content: string;
}

export interface LinkNode {
  type: "link";
  name: string;
  href: string;
  download?: boolean;
  description?: string;
}

export type FsNode = DirNode | FileNode | LinkNode;

/** Caminho a partir da raiz (~). [] é a raiz. */
export type Path = string[];

export type Mode = "terminal" | "gui";
