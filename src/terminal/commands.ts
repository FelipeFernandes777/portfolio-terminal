import { banner } from "../config/banner";
import type { Profile } from "@/config/profile";
import { matchCompletion, type Completion } from "./completion";
import { getDir, getNode, pathLabel, relativePath, resolvePath, sortedChildren } from "./fs";
import { badge, mdToLines } from "./markdown";
import { closest } from "./suggest";
import type { DirNode, FsNode, Line, LinkNode, Mode, Path, Seg } from "./types";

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
export const errorLine = (text: string): Line => [{ text: `✖ ${text}`, color: "red" }];
export const successLine = (text: string): Line => [{ text: `✔ ${text}`, color: "green", bold: true }];
const err = (text: string, extra: Line[] = []): Result => ({ error: true, lines: [errorLine(text), ...extra] });

function openLink(node: LinkNode): Result {
  return {
    open: { href: node.href, download: node.download },
    lines: [node.download
      ? successLine(`Download de ${node.name} solicitado.`)
      : [{ text: `abrindo ${node.href}…`, color: "muted" }]],
  };
}

function profileLine(profile: Profile): Line {
  const line: Line = [{ text: profile.role, color: "yellow", bold: true, block: "profile" }];
  for (const tech of profile.stack) {
    line.push({ text: line.length === 1 ? "\n" : " " }, badge(tech));
  }
  return line;
}

export function bannerLines(profile: Profile): Line[] {
  return [
    [{ text: banner.join("\n"), block: "banner" }, { text: `${profile.user}@${profile.host}` }],
    profileLine(profile),
  ];
}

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

function socialCommand(name: "linkedin" | "github", label: string): Command {
  return {
    name,
    usage: name,
    summary: `abre o perfil no ${label}`,
    group: "contato",
    run(_args, { profile }) {
      const href = profile[name];
      if (!href) return err(`Perfil do ${label} indisponível.`);
      return { open: { href }, lines: [[{ text: href, href, color: "cyan", underline: true }]] };
    },
  };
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
        if (node.type === "link") return openLink(node);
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
      if (!node) node = ctx.root.children.find((c) => c.type === "link" && c.name === args[0]) ?? null;
      if (!node) return notFound("open", args[0], ctx, "any");
      if (node.type === "dir") return { cwd: path };
      if (node.type === "file") return { lines: catNode(node) };
      return openLink(node);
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
    usage: "tree [pasta]",
    summary: "mostra todas as pastas e arquivos",
    group: "nav",
    run(args, ctx) {
      const path = args.length ? resolvePath(ctx.cwd, args[0]) : ctx.cwd;
      const dir = getDir(ctx.root, path);
      if (!dir) return notFound("tree", args[0], ctx, "dir");
      const [d, f] = countTree(dir);
      return {
        lines: [
          [{ text: pathLabel(path), color: "blue", bold: true }],
          ...treeLines(dir, ctx, path),
          [],
          [{ text: `${d} diretórios, ${f} arquivos`, color: "muted" }],
        ],
      };
    },
  },
  {
    name: "banner",
    usage: "banner",
    summary: "mostra a apresentação e a stack do Felipe",
    group: "info",
    run: (_a, { profile }) => ({ lines: bannerLines(profile) }),
  },
  {
    name: "whoami",
    usage: "whoami",
    summary: "quem é o Felipe",
    group: "info",
    run: (_a, { profile }) => ({
      lines: [
        [{ text: profile.name, color: "text", bold: true }],
        profileLine(profile),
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
  socialCommand("linkedin", "LinkedIn"),
  socialCommand("github", "GitHub"),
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
      if (args[0] !== "log") return { error: true, lines: [[...errorLine("git: aqui só o "), { text: "git log", color: "blue", underline: true, cmd: "git log --oneline" }, { text: " funciona 😉", color: "muted" }]] };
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
        return { error: true, lines: [[...errorLine("tente "), { text: "kubectl get pods", color: "blue", underline: true, cmd: "kubectl get pods" }]] };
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
    run: (_a, { profile }) => ({ error: false, lines: [errorLine(`${profile.user} is not in the sudoers file. This incident will be reported. 😉`)] }),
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

const PORTFOLIO_ALIASES = {
  indicacoes: "cat ~/indicacoes/README.md",
  recomendacoes: "cat ~/indicacoes/README.md",
  curriculo: "open curriculo.pdf",
};

const ALIASES: Record<string, string> = {
  ...PORTFOLIO_ALIASES,
  ll: "ls -l", dir: "ls", la: "ls -l", cls: "clear",
  ajuda: "help", "?": "help", man: "help",
  vim: "cat", nano: "cat", less: "cat", more: "cat",
};

function aliasFor(name: string) {
  const key = name.toLowerCase();
  return Object.hasOwn(ALIASES, key) ? ALIASES[key] : undefined;
}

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
  for (const [name, command] of Object.entries(PORTFOLIO_ALIASES)) {
    out.push([{ text: "  " }, { text: pad(name, 22), color: "green", cmd: name }, { text: command, color: "muted" }]);
  }
  out.push([{ text: "  Tab completa e avança  ·  Shift+Tab volta  ·  Esc cancela  ·  → aceita", color: "muted" }]);
  out.push([{ text: "  ↑ ↓ histórico  ·  Ctrl+L limpa  ·  Ctrl+C cancela", color: "muted" }]);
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
  const alias = aliasFor(tokens[0]);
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
  const guess = closest(name, [...COMMAND_NAMES, ...Object.keys(PORTFOLIO_ALIASES)]);
  return err(`zsh: command not found: ${name}`, guess ? [didYouMean([guess, ...args].join(" "))] : [[{ text: "digite ", color: "muted" }, { text: "help", color: "yellow", cmd: "help" }, { text: " para ver os comandos", color: "muted" }]]);
}

/** Completa somente argumentos que o comando aceita. */
export function complete(input: string, ctx: Ctx): Completion {
  const tokens = tokenize(input);
  if (!tokens.length) return { value: input };
  const partial = /\s$/.test(input) ? "" : tokens.pop()!;
  if (!input.endsWith(partial)) return { value: input };
  const head = input.slice(0, input.length - partial.length);
  if (!tokens.length) {
    const names = COMMANDS.filter((command) => !command.hidden).map((command) => command.name);
    return matchCompletion(head, partial, [...names, ...Object.keys(PORTFOLIO_ALIASES)]);
  }

  const name = tokens[0].toLowerCase();
  if (Object.hasOwn(PORTFOLIO_ALIASES, name)) return { value: input };
  const command = aliasFor(name)?.split(" ")[0] ?? name;
  const args = tokens.slice(1);
  if (command === "git" || command === "kubectl") {
    const words = command === "git" ? ["log"] : ["get", "pods"];
    if (args.length >= words.length || args.some((arg, i) => arg !== words[i])) return { value: input };
    return matchCompletion(head, partial, [words.slice(args.length).join(" ")]);
  }

  if (!["cd", "cat", "open", "ls", "tree"].includes(command)) return { value: input };
  const paths = command === "ls" ? args.filter((arg) => !arg.startsWith("-")) : args;
  if (command !== "cat" && paths.length) return { value: input };

  const slash = partial.lastIndexOf("/");
  const folder = partial.slice(0, slash + 1);
  const leaf = partial.slice(slash + 1);
  const dir = getDir(ctx.root, resolvePath(ctx.cwd, folder || "."));
  if (!dir) return { value: input };
  if (leaf === "~" || leaf === "." || leaf === "..") return { value: input + "/" };

  const names = dir.children
    .filter((node) => node.type === "dir" || command === "open" ||
      (command === "cat" && node.type === "file" && /\.(md|txt)$/i.test(node.name)))
    .map((node) => node.name + (node.type === "dir" ? "/" : ""));

  if (command === "open" && !folder && dir !== ctx.root) {
    for (const node of ctx.root.children) {
      if (node.type === "link" && !dir.children.some((child) => child.name === node.name)) names.push(node.name);
    }
  }
  return matchCompletion(head + folder, leaf, names);
}

/** Sugestões clicáveis para a barra de baixo, de acordo com a pasta atual. */
export function suggestionsFor(root: DirNode, cwd: Path): string[] {
  const dir = getDir(root, cwd);
  const out: string[] = [];
  if (!dir) return ["cd ~", "help"];
  if (dir.children.some((c) => c.name === "README.md")) out.push("cat README.md");
  for (const c of dir.children) if (c.type === "dir" && out.length < 3) out.push(`cd ${c.name}`);
  if (!cwd.length && getDir(root, ["indicacoes"]) && !out.includes("cd indicacoes")) out.push("cd indicacoes");
  for (const c of dir.children) if (c.type === "link" && out.length < 4) out.push(`open ${c.name}`);
  if (cwd.length) out.push("cd ..");
  if (!cwd.length && !out.includes("open curriculo.pdf")) out.push("open curriculo.pdf");
  out.push(cwd.length ? "ls -l" : "help");
  return Array.from(new Set(out)).slice(0, 5);
}
