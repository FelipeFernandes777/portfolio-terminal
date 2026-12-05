import type { Profile } from "@/config/profile";
import { getDir, getNode, pathLabel, relativePath, resolvePath, sortedChildren } from "./fs";
import { mdToLines } from "./markdown";
import { closest } from "./suggest";
import type { DirNode, FsNode, Line, Mode, Path, Seg } from "./types";

export interface Ctx {
  root: DirNode;
  cwd: Path;
  prevCwd: Path | null;
  history: string[];
  profile: Profile;
}

export interface Result {
  lines?: Line[];
  cwd?: Path;
  clear?: boolean;
  mode?: Mode;
  open?: { href: string; download?: boolean };
  contact?: boolean;
  error?: boolean;
}

type Group = "nav" | "contato" | "info" | "extra";

interface Command {
  name: string;
  usage: string;
  summary: string;
  group: Group;
  hidden?: boolean;
  run: (args: string[], ctx: Ctx) => Result;
}

const pad = (s: string, n: number) => s + " ".repeat(Math.max(1, n - s.length));
const err = (text: string, extra: Line[] = []): Result => ({ error: true, lines: [[{ text, color: "red" }], ...extra] });
const didYouMean = (cmd: string): Line => [
  { text: "→ você quis dizer ", color: "muted" },
  { text: cmd, color: "blue", underline: true, cmd },
  { text: "?", color: "muted" },
];

/** Segmento clicável para um item do diretório listado. */
function entrySeg(node: FsNode, ctx: Ctx, dirPath: Path): Seg {
  const target = [...dirPath, node.name];
  const rel = relativePath(ctx.cwd, target);
  if (node.type === "dir") return { text: node.name + "/", color: "blue", underline: true, cmd: `cd ${rel}` };
  if (node.type === "file") return { text: node.name, color: "text", underline: true, cmd: `cat ${rel}` };
  return { text: node.name, color: "cyan", underline: true, cmd: `open ${rel}` };
}

/** Lista curta (como `ls`) de uma pasta, com comandos clicáveis relativos a `ctx.cwd`. */
function inlineListing(dir: DirNode, ctx: Ctx, dirPath: Path): Line[] {
  const kids = sortedChildren(dir);
  if (!kids.length) return [];
  const line: Line = [];
  kids.forEach((k, i) => {
    if (i) line.push({ text: "     ", color: "text" });
    line.push(entrySeg(k, ctx, dirPath));
  });
  return [line];
}

function notFound(cmdName: string, arg: string, ctx: Ctx, kind: "dir" | "file" | "any"): Result {
  const target = resolvePath(ctx.cwd, arg);
  const parentPath = target.slice(0, -1);
  const parent = getDir(ctx.root, parentPath);
  const lines: Line[] = [];
  if (parent) {
    const pool = parent.children.filter((c) => kind === "any" || (kind === "dir" ? c.type === "dir" : c.type !== "dir"));
    const guess = closest(target[target.length - 1] ?? "", pool.map((c) => c.name));
    if (guess) lines.push(didYouMean(`${cmdName} ${relativePath(ctx.cwd, [...parentPath, guess])}`));
  }
  return err(`${cmdName}: no such file or directory: ${arg}`, lines);
}

function catNode(node: FsNode): Line[] {
  if (node.type !== "file") return [];
  if (node.name.endsWith(".md")) return mdToLines(node.content);
  return node.content.replace(/\r/g, "").replace(/\n+$/, "").split("\n").map((t) => [{ text: t || " ", color: "text" as const }]);
}

function treeLines(dir: DirNode, ctx: Ctx, dirPath: Path, prefix = ""): Line[] {
  const kids = sortedChildren(dir);
  const out: Line[] = [];
  kids.forEach((k, i) => {
    const lastKid = i === kids.length - 1;
    out.push([{ text: prefix + (lastKid ? "└── " : "├── "), color: "muted" }, entrySeg(k, ctx, dirPath)]);
    if (k.type === "dir") out.push(...treeLines(k, ctx, [...dirPath, k.name], prefix + (lastKid ? "    " : "│   ")));
  });
  return out;
}

function countTree(dir: DirNode): [number, number] {
  let d = 0;
  let f = 0;
  for (const c of dir.children) {
    if (c.type === "dir") {
      const [cd, cf] = countTree(c);
      d += 1 + cd;
      f += cf;
    } else f++;
  }
  return [d, f];
}

export const COMMANDS: Command[] = [
  {
    name: "ls",
    usage: "ls [-l] [pasta]",
    summary: "lista o diretório atual",
    group: "nav",
    run(args, ctx) {
      const long = args.includes("-l") || args.includes("-la") || args.includes("-al");
      const target = args.find((a) => !a.startsWith("-"));
      const path = target ? resolvePath(ctx.cwd, target) : ctx.cwd;
      const node = getNode(ctx.root, path);
      if (!node) return notFound("ls", target ?? "", ctx, "any");
      if (node.type !== "dir") return { lines: [[entrySeg(node, ctx, path.slice(0, -1))]] };
      const kids = sortedChildren(node);
      if (!kids.length) return { lines: [[{ text: "(vazio)", color: "muted" }]] };
      if (!long) {
        const line: Line = [];
        kids.forEach((k, i) => {
          if (i) line.push({ text: "     ", color: "text" });
          line.push(entrySeg(k, ctx, path));
        });
        return { lines: [line] };
      }
      const width = Math.max(...kids.map((k) => k.name.length + (k.type === "dir" ? 1 : 0))) + 4;
      return {
        lines: kids.map((k) => {
          const perm = k.type === "dir" ? "drwxr-xr-x  " : k.type === "link" ? "lrwxr-xr-x  " : "-rw-r--r--  ";
          const nameLen = k.name.length + (k.type === "dir" ? 1 : 0);
          const desc =
            k.type === "dir" ? k.description ?? "" : k.type === "link" ? `-> ${k.href.startsWith("/") ? "download" : k.href}` : "";
          return [
            { text: perm, color: "muted" },
            entrySeg(k, ctx, path),
            { text: " ".repeat(width - nameLen), color: "text" },
            { text: desc, color: "muted" },
          ] as Line;
        }),
      };
    },
  },
  {
    name: "cd",
    usage: "cd <pasta>",
    summary: "entra numa pasta  (cd .. volta, cd ~ vai pro início)",
    group: "nav",
    run(args, ctx) {
      const arg = args[0] ?? "~";
      if (arg === "-") {
        if (!ctx.prevCwd) return err("cd: não há diretório anterior");
        return { cwd: ctx.prevCwd, lines: [[{ text: pathLabel(ctx.prevCwd), color: "muted" }]] };
      }
      const path = resolvePath(ctx.cwd, arg);
      const node = getNode(ctx.root, path);
      if (!node) return notFound("cd", arg, ctx, "dir");
      if (node.type !== "dir") {
        const rel = relativePath(ctx.cwd, path);
        return err(`cd: not a directory: ${arg}`, [didYouMean(`${node.type === "file" ? "cat" : "open"} ${rel}`)]);
      }
      // Mostra o conteúdo da pasta logo após o cd: quem não usa terminal já vê para onde ir.
      return { cwd: path, lines: inlineListing(node, { ...ctx, cwd: path }, path) };
    },
  },
  {
    name: "cat",
    usage: "cat <arquivo>",
    summary: "abre um arquivo",
    group: "nav",
    run(args, ctx) {
      if (!args.length) {
        const dir = getDir(ctx.root, ctx.cwd);
        const readme = dir?.children.find((c) => c.name === "README.md");
        return err("cat: falta o nome do arquivo", readme ? [didYouMean("cat README.md")] : []);
      }
      const lines: Line[] = [];
      for (const a of args) {
        const path = resolvePath(ctx.cwd, a);
        const node = getNode(ctx.root, path);
        if (!node) return notFound("cat", a, ctx, "file");
        if (node.type === "dir") {
          const rel = relativePath(ctx.cwd, path);
          const readme = node.children.find((c) => c.name === "README.md");
          return err(`cat: ${a}: Is a directory`, [didYouMean(readme ? `cat ${rel}/README.md` : `ls ${rel}`)]);
        }
        if (node.type === "link") return { open: { href: node.href, download: node.download }, lines: [[{ text: `abrindo ${node.name}…`, color: "muted" }]] };
        if (lines.length) lines.push([]);
        lines.push(...catNode(node));
      }
      return { lines };
    },
  },
  {
    name: "open",
    usage: "open <item>",
    summary: "abre um link ou baixa um arquivo",
    group: "contato",
    run(args, ctx) {
      if (!args.length) return err("open: diga o que abrir. Ex.: open curriculo.pdf");
      const path = resolvePath(ctx.cwd, args[0]);
      let node = getNode(ctx.root, path);
      // atalho: "open curriculo.pdf" funciona de qualquer pasta
      if (!node) node = ctx.root.children.find((c) => c.name === args[0]) ?? null;
      if (!node) return notFound("open", args[0], ctx, "any");
      if (node.type === "dir") return { cwd: path };
      if (node.type === "file") return { lines: catNode(node) };
      return {
        open: { href: node.href, download: node.download },
        lines: [[{ text: node.download ? `baixando ${node.name}…` : `abrindo ${node.href}…`, color: "muted" }]],
      };
    },
  },
  {
    name: "pwd",
    usage: "pwd",
    summary: "mostra onde você está",
    group: "nav",
    run: (_a, ctx) => ({ lines: [[{ text: `/Users/${ctx.profile.user}${ctx.cwd.length ? "/" + ctx.cwd.join("/") : ""}`, color: "text" }]] }),
  },
  {
    name: "tree",
    usage: "tree",
    summary: "mostra todas as pastas e arquivos",
    group: "nav",
    run(_a, ctx) {
      const dir = getDir(ctx.root, ctx.cwd)!;
      const [d, f] = countTree(dir);
      return { lines: [[{ text: pathLabel(ctx.cwd), color: "blue", bold: true }], ...treeLines(dir, ctx, ctx.cwd), [], [{ text: `${d} diretórios, ${f} arquivos`, color: "muted" }]] };
    },
  },
  {
    name: "whoami",
    usage: "whoami",
    summary: "quem é o Felipe",
    group: "info",
    run: (_a, { profile }) => ({
      lines: [
        [
          { text: profile.name, color: "text", bold: true },
          { text: "  ·  ", color: "muted" },
          { text: profile.role, color: "yellow" },
        ],
        [{ text: profile.stack.join(" · "), color: "cyan" }],
        [{ text: `${profile.location} · ${profile.availability}`, color: "muted" }],
      ],
    }),
  },
  {
    name: "contato",
    usage: "contato",
    summary: "manda uma mensagem pro Felipe",
    group: "contato",
    run: () => ({ contact: true }),
  },
  {
    name: "help",
    usage: "help",
    summary: "lista os comandos",
    group: "info",
    run: () => ({ lines: helpLines() }),
  },
  {
    name: "clear",
    usage: "clear",
    summary: "limpa a tela  (Ctrl+L)",
    group: "info",
    run: () => ({ clear: true }),
  },
  {
    name: "gui",
    usage: "gui",
    summary: "abre o modo visual (página comum)",
    group: "info",
    run: () => ({ mode: "gui", lines: [[{ text: "abrindo o modo visual…", color: "muted" }]] }),
  },
  {
    name: "history",
    usage: "history",
    summary: "comandos que você já rodou",
    group: "extra",
    run: (_a, ctx) => ({
      lines: ctx.history.length
        ? ctx.history.map((h, i) => [{ text: pad(String(i + 1), 5), color: "muted" }, { text: h, color: "text", cmd: h }] as Line)
        : [[{ text: "(histórico vazio)", color: "muted" }]],
    }),
  },
  {
    name: "git",
    usage: "git log",
    summary: "a trajetória do Felipe em commits",
    group: "extra",
    run(args, { profile }) {
      if (args[0] !== "log") return { lines: [[{ text: "git: aqui só o ", color: "muted" }, { text: "git log", color: "blue", underline: true, cmd: "git log --oneline" }, { text: " funciona 😉", color: "muted" }]] };
      return {
        lines: profile.timeline.map((t) => {
          const l: Line = [{ text: t.hash + " ", color: "yellow" }];
          if (t.head) l.push({ text: "(HEAD -> main) ", color: "cyan" });
          l.push({ text: `${t.year}  ${t.text}`, color: t.pending ? "yellow" : "text" });
          return l;
        }),
      };
    },
  },
  {
    name: "kubectl",
    usage: "kubectl get pods",
    summary: "a stack rodando como serviços",
    group: "extra",
    run(args, { profile }) {
      if (args[0] !== "get" || !args[1]?.startsWith("pod")) {
        return { lines: [[{ text: "tente ", color: "muted" }, { text: "kubectl get pods", color: "blue", underline: true, cmd: "kubectl get pods" }]] };
      }
      return {
        lines: [
          [{ text: pad("NAME", 20) + pad("READY", 8) + pad("STATUS", 10) + "USADO EM", color: "muted" }],
          ...profile.pods.map(
            (p) =>
              [
                { text: pad(p.name, 20) + pad("1/1", 8), color: "text" },
                { text: pad("Running", 10), color: "green" },
                { text: p.where, color: "text" },
              ] as Line,
          ),
          [],
          [{ text: "# cada pod é uma tecnologia; USADO EM mostra onde ela rodou de verdade", color: "muted" }],
        ],
      };
    },
  },
  {
    name: "echo",
    usage: "echo <texto>",
    summary: "repete o texto",
    group: "extra",
    hidden: true,
    run: (args) => ({ lines: [[{ text: args.join(" ") || " ", color: "text" }]] }),
  },
  {
    name: "date",
    usage: "date",
    summary: "data e hora",
    group: "extra",
    hidden: true,
    run: () => ({ lines: [[{ text: new Date().toLocaleString("pt-BR", { dateStyle: "full", timeStyle: "medium" }), color: "text" }]] }),
  },
  {
    name: "sudo",
    usage: "sudo",
    summary: "",
    group: "extra",
    hidden: true,
    run: (_a, { profile }) => ({ error: false, lines: [[{ text: `${profile.user} is not in the sudoers file. This incident will be reported. 😉`, color: "red" }]] }),
  },
  {
    name: "exit",
    usage: "exit",
    summary: "",
    group: "extra",
    hidden: true,
    run: () => ({
      lines: [
        [{ text: "Não dá pra sair do portfólio… mas dá pra levar o currículo: ", color: "muted" }, { text: "open curriculo.pdf", color: "blue", underline: true, cmd: "open curriculo.pdf" }],
      ],
    }),
  },
];

const ALIASES: Record<string, string> = { ll: "ls -l", dir: "ls", la: "ls -l", cls: "clear", ajuda: "help", "?": "help", man: "help", vim: "cat", nano: "cat", less: "cat", more: "cat" };

export const COMMAND_NAMES = COMMANDS.map((c) => c.name);

export function helpLines(): Line[] {
  const groups: [Group, string][] = [
    ["nav", "NAVEGAÇÃO"],
    ["contato", "CONTATO"],
    ["info", "GERAL"],
    ["extra", "EXTRAS"],
  ];
  const out: Line[] = [];
  for (const [g, title] of groups) {
    const cmds = COMMANDS.filter((c) => c.group === g && !c.hidden);
    if (!cmds.length) continue;
    if (out.length) out.push([]);
    out.push([{ text: title, color: "yellow", bold: true }]);
    for (const c of cmds) {
      const runnable = /[<[]/.test(c.usage) ? c.name : c.usage;
      out.push([{ text: "  " }, { text: pad(c.usage, 22), color: "green", cmd: runnable }, { text: c.summary, color: "muted" }]);
    }
  }
  out.push([]);
  out.push([{ text: "ATALHOS", color: "yellow", bold: true }]);
  out.push([{ text: "  Tab completa  ·  ↑ ↓ histórico  ·  Ctrl+L limpa  ·  Ctrl+C cancela", color: "muted" }]);
  return out;
}

/** Divide a entrada respeitando aspas. */
export function tokenize(input: string): string[] {
  const out: string[] = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  for (const m of input.matchAll(re)) out.push(m[1] ?? m[2] ?? m[3]);
  return out;
}

export function runCommand(input: string, ctx: Ctx): Result {
  const trimmed = input.trim();
  if (!trimmed) return {};
  let tokens = tokenize(trimmed);
  const alias = ALIASES[tokens[0].toLowerCase()];
  if (alias) tokens = [...tokenize(alias), ...tokens.slice(1)];
  const [name, ...args] = tokens;
  const cmd = COMMANDS.find((c) => c.name === name.toLowerCase());
  if (cmd) return cmd.run(args, ctx);

  // Digitou o nome de uma pasta/arquivo direto? Sugere o comando certo.
  const node = getNode(ctx.root, resolvePath(ctx.cwd, name));
  if (node && trimmed === name) {
    const verb = node.type === "dir" ? "cd" : node.type === "file" ? "cat" : "open";
    return err(`zsh: command not found: ${name}`, [didYouMean(`${verb} ${name}`)]);
  }
  const guess = closest(name, COMMAND_NAMES);
  return err(`zsh: command not found: ${name}`, guess ? [didYouMean([guess, ...args].join(" "))] : [[{ text: "digite ", color: "muted" }, { text: "help", color: "yellow", cmd: "help" }, { text: " para ver os comandos", color: "muted" }]]);
}

/** Autocompletar com Tab. Retorna o novo valor e, se houver várias opções, a lista. */
export function complete(input: string, ctx: Ctx): { value: string; options?: string[] } {
  const endsWithSpace = /\s$/.test(input);
  const tokens = tokenize(input);
  if (tokens.length === 0) return { value: input };
  if (tokens.length === 1 && !endsWithSpace) {
    const opts = COMMANDS.filter((c) => !c.hidden && c.name.startsWith(tokens[0])).map((c) => c.name);
    if (opts.length === 1) return { value: opts[0] + " " };
    return opts.length ? { value: commonPrefix(opts) || input, options: opts } : { value: input };
  }
  const partial = endsWithSpace ? "" : tokens[tokens.length - 1];
  const head = endsWithSpace ? input : input.slice(0, input.length - partial.length);
  const slash = partial.lastIndexOf("/");
  const dirPart = slash >= 0 ? partial.slice(0, slash + 1) : "";
  const namePart = slash >= 0 ? partial.slice(slash + 1) : partial;
  const dir = getDir(ctx.root, resolvePath(ctx.cwd, dirPart || "."));
  if (!dir) return { value: input };
  const onlyDirs = tokens[0] === "cd";
  const matches = dir.children.filter((c) => c.name.startsWith(namePart) && (!onlyDirs || c.type === "dir"));
  const label = (c: FsNode) => c.name + (c.type === "dir" ? "/" : "");
  if (matches.length === 1) return { value: head + dirPart + label(matches[0]) + (matches[0].type === "dir" ? "" : " ") };
  if (matches.length > 1) return { value: head + dirPart + commonPrefix(matches.map((m) => m.name)), options: matches.map(label) };
  return { value: input };
}

function commonPrefix(list: string[]): string {
  if (!list.length) return "";
  let p = list[0];
  for (const s of list) while (!s.startsWith(p)) p = p.slice(0, -1);
  return p;
}

/** Sugestões clicáveis para a barra de baixo, de acordo com a pasta atual. */
export function suggestionsFor(root: DirNode, cwd: Path): string[] {
  const dir = getDir(root, cwd);
  const out: string[] = [];
  if (!dir) return ["cd ~", "help"];
  if (dir.children.some((c) => c.name === "README.md")) out.push("cat README.md");
  for (const c of dir.children) if (c.type === "dir" && out.length < 3) out.push(`cd ${c.name}`);
  for (const c of dir.children) if (c.type === "link" && out.length < 4) out.push(`open ${c.name}`);
  if (cwd.length) out.push("cd ..");
  if (!cwd.length && !out.includes("open curriculo.pdf")) out.push("open curriculo.pdf");
  out.push(cwd.length ? "ls -l" : "help");
  return Array.from(new Set(out)).slice(0, 5);
}
