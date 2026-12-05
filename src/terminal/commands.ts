import { copy } from "../i18n";
import { htmlLang, type Lang } from "../i18n/locale";
import { banner } from "../config/banner";
import type { Profile } from "@/config/profile";
import { matchCompletion, type Completion } from "./completion";
import { getDir, getNode, pathLabel, relativePath, resolvePath, sortedChildren } from "./fs";
import { badge, mdToLines } from "./markdown";
import { closest } from "./suggest";
import type { DirNode, FsNode, Line, LinkNode, Mode, Path, Seg } from "./types";

export interface Ctx {
  lang?: Lang;
  root: DirNode;
  cwd: Path;
  prevCwd: Path | null;
  history: string[];
  profile: Profile;
}

export interface Result {
  lang?: Lang;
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

function openLink(node: LinkNode, lang?: Lang): Result {
  const t = copy(lang);
  return {
    open: { href: node.href, download: node.download },
    lines: [node.download
      ? successLine(`${t.download} — ${node.name}`)
      : [{ text: `${t.opening} ${node.href}…`, color: "muted" }]],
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

const didYouMean = (ctx: Ctx, cmd: string): Line => [
  { text: copy(ctx.lang).guess, color: "muted" },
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
    if (guess) lines.push(didYouMean(ctx, `${cmdName} ${relativePath(ctx.cwd, [...parentPath, guess])}`));
  }
  return err(`${cmdName}: ${copy(ctx.lang).missing}: ${arg}`, lines);
}

function catNode(node: FsNode, lang?: Lang): Line[] {
  if (node.type !== "file") return [];
  if (node.name.endsWith(".md")) return mdToLines(node.content, lang);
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
    ...copy().commands[name],
    group: "contato",
    run(_args, { profile, lang }) {
      const href = profile[name];
      if (!href) return err(`${label} — ${copy(lang).unavailable}`);
      return { open: { href }, lines: [[{ text: href, href, color: "cyan", underline: true }]] };
    },
  };
}

export const COMMANDS: Command[] = [
  {
    name: "ls",
    ...copy().commands.ls,
    group: "nav",
    run(args, ctx) {
      const long = args.includes("-l") || args.includes("-la") || args.includes("-al");
      const target = args.find((a) => !a.startsWith("-"));
      const path = target ? resolvePath(ctx.cwd, target) : ctx.cwd;
      const node = getNode(ctx.root, path);
      if (!node) return notFound("ls", target ?? "", ctx, "any");
      if (node.type !== "dir") return { lines: [[entrySeg(node, ctx, path.slice(0, -1))]] };
      const kids = sortedChildren(node);
      if (!kids.length) return { lines: [[{ text: copy(ctx.lang).empty, color: "muted" }]] };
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
    ...copy().commands.cd,
    group: "nav",
    run(args, ctx) {
      const arg = args[0] ?? "~";
      if (arg === "-") {
        if (!ctx.prevCwd) return err(`cd: ${copy(ctx.lang).noPrev}`);
        return { cwd: ctx.prevCwd, lines: [[{ text: pathLabel(ctx.prevCwd), color: "muted" }]] };
      }
      const path = resolvePath(ctx.cwd, arg);
      const node = getNode(ctx.root, path);
      if (!node) return notFound("cd", arg, ctx, "dir");
      if (node.type !== "dir") {
        const rel = relativePath(ctx.cwd, path);
        return err(`cd: ${copy(ctx.lang).notDir}: ${arg}`, [didYouMean(ctx, `${node.type === "file" ? "cat" : "open"} ${rel}`)]);
      }
      // Mostra o conteúdo da pasta logo após o cd: quem não usa terminal já vê para onde ir.
      return { cwd: path, lines: inlineListing(node, { ...ctx, cwd: path }, path) };
    },
  },
  {
    name: "cat",
    ...copy().commands.cat,
    group: "nav",
    run(args, ctx) {
      if (!args.length) {
        const dir = getDir(ctx.root, ctx.cwd);
        const readme = dir?.children.find((c) => c.name === "README.md");
        return err(`cat: ${copy(ctx.lang).noFile}`, readme ? [didYouMean(ctx, "cat README.md")] : []);
      }
      const lines: Line[] = [];
      for (const a of args) {
        const path = resolvePath(ctx.cwd, a);
        const node = getNode(ctx.root, path);
        if (!node) return notFound("cat", a, ctx, "file");
        if (node.type === "dir") {
          const rel = relativePath(ctx.cwd, path);
          const readme = node.children.find((c) => c.name === "README.md");
          return err(`cat: ${a}: ${copy(ctx.lang).isDir}`, [didYouMean(ctx, readme ? `cat ${rel}/README.md` : `ls ${rel}`)]);
        }
        if (node.type === "link") return openLink(node, ctx.lang);
        if (lines.length) lines.push([]);
        lines.push(...catNode(node, ctx.lang));
      }
      return { lines };
    },
  },
  {
    name: "open",
    ...copy().commands.open,
    group: "contato",
    run(args, ctx) {
      if (!args.length) return err(`open: ${copy(ctx.lang).noOpen}`);
      const path = resolvePath(ctx.cwd, args[0]);
      let node = getNode(ctx.root, path);
      // atalho: "open curriculo.pdf" funciona de qualquer pasta
      if (!node) node = ctx.root.children.find((c) => c.type === "link" && c.name === args[0]) ?? null;
      if (!node) return notFound("open", args[0], ctx, "any");
      if (node.type === "dir") return { cwd: path };
      if (node.type === "file") return { lines: catNode(node, ctx.lang) };
      return openLink(node, ctx.lang);
    },
  },
  {
    name: "pwd",
    ...copy().commands.pwd,
    group: "nav",
    run: (_a, ctx) => ({ lines: [[{ text: `/Users/${ctx.profile.user}${ctx.cwd.length ? "/" + ctx.cwd.join("/") : ""}`, color: "text" }]] }),
  },
  {
    name: "tree",
    ...copy().commands.tree,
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
          [{ text: `${d} ${copy(ctx.lang).dirs}, ${f} ${copy(ctx.lang).files}`, color: "muted" }],
        ],
      };
    },
  },
  {
    name: "banner",
    ...copy().commands.banner,
    group: "info",
    run: (_a, { profile }) => ({ lines: bannerLines(profile) }),
  },
  {
    name: "whoami",
    ...copy().commands.whoami,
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
    ...copy().commands.contato,
    group: "contato",
    run: () => ({ contact: true }),
  },
  socialCommand("linkedin", "LinkedIn"),
  socialCommand("github", "GitHub"),
  {
    name: "lang",
    ...copy().commands.lang,
    group: "info",
    run(args, ctx) {
      const next = args[0]?.toLowerCase();
      if (args.length !== 1 || (next !== "pt" && next !== "en")) {
        return err(copy(ctx.lang).langUsage, [didYouMean(ctx, ctx.lang === "en" ? "lang pt" : "lang en")]);
      }
      return { lang: next, lines: [successLine(`${copy(next).current} · ${next.toUpperCase()}`)] };
    },
  },
  {
    name: "help",
    ...copy().commands.help,
    group: "info",
    run: (_args, ctx) => ({ lines: helpLines(ctx.lang) }),
  },
  {
    name: "clear",
    ...copy().commands.clear,
    group: "info",
    run: () => ({ clear: true }),
  },
  {
    name: "gui",
    ...copy().commands.gui,
    group: "info",
    run: (_args, ctx) => ({ mode: "gui", lines: [[{ text: copy(ctx.lang).openingGui, color: "muted" }]] }),
  },
  {
    name: "history",
    ...copy().commands.history,
    group: "extra",
    run: (_a, ctx) => ({
      lines: ctx.history.length
        ? ctx.history.map((h, i) => [{ text: pad(String(i + 1), 5), color: "muted" }, { text: h, color: "text", cmd: h }] as Line)
        : [[{ text: copy(ctx.lang).noHistory, color: "muted" }]],
    }),
  },
  {
    name: "git",
    ...copy().commands.git,
    group: "extra",
    run(args, { profile, lang }) {
      if (args[0] !== "log") return { error: true, lines: [[...errorLine(copy(lang).try), { text: "git log", color: "blue", underline: true, cmd: "git log --oneline" }]] };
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
    ...copy().commands.kubectl,
    group: "extra",
    run(args, { profile, lang }) {
      if (args[0] !== "get" || !args[1]?.startsWith("pod")) {
        return { error: true, lines: [[...errorLine(copy(lang).try), { text: "kubectl get pods", color: "blue", underline: true, cmd: "kubectl get pods" }]] };
      }
      return {
        lines: [
          [{ text: pad("NAME", 20) + pad("READY", 8) + pad("STATUS", 10) + copy(lang).used, color: "muted" }],
          ...profile.pods.map(
            (p) =>
              [
                { text: pad(p.name, 20) + pad("1/1", 8), color: "text" },
                { text: pad("Running", 10), color: "green" },
                { text: p.where, color: "text" },
              ] as Line,
          ),
          [],
          [{ text: copy(lang).pods, color: "muted" }],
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
    run: (_args, ctx) => ({ lines: [[{ text: new Date().toLocaleString(htmlLang(ctx.lang ?? "pt"), { dateStyle: "full", timeStyle: "medium" }), color: "text" }]] }),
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
    run: (_args, ctx) => ({
      lines: [
        [{ text: copy(ctx.lang).exit, color: "muted" }, { text: "open curriculo.pdf", color: "blue", underline: true, cmd: "open curriculo.pdf" }],
      ],
    }),
  },
];

const PORTFOLIO_ALIASES = {
  indicacoes: "cat ~/indicacoes/README.md",
  recomendacoes: "cat ~/indicacoes/README.md",
  curriculo: "open curriculo.pdf",
};

const EN_ALIASES = { recommendations: "indicacoes", resume: "curriculo", contact: "contato" };

const ALIASES: Record<string, string> = {
  recommendations: PORTFOLIO_ALIASES.indicacoes, resume: PORTFOLIO_ALIASES.curriculo, contact: "contato",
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

export function helpLines(lang: Lang = "pt"): Line[] {
  const t = copy(lang);
  const groups = Object.entries(t.groups);
  const out: Line[] = [];
  for (const [g, title] of groups) {
    const cmds = COMMANDS.filter((c) => c.group === g && !c.hidden);
    if (!cmds.length) continue;
    if (out.length) out.push([]);
    out.push([{ text: title, color: "yellow", bold: true }]);
    for (const c of cmds) {
      const { usage, summary } = t.commands[c.name as keyof typeof t.commands] ?? c;
      const runnable = c.name === "lang" ? (lang === "pt" ? "lang en" : "lang pt")
        : /[<[]/.test(usage) ? c.name : usage;
      out.push([{ text: "  " }, { text: pad(usage, 22), color: "green", cmd: runnable }, { text: summary, color: "muted" }]);
    }
  }
  out.push([]);
  out.push([{ text: t.shortcuts, color: "yellow", bold: true }]);
  for (const [name, command] of Object.entries(lang === "en" ? { ...PORTFOLIO_ALIASES, ...EN_ALIASES } : PORTFOLIO_ALIASES)) {
    out.push([{ text: "  " }, { text: pad(name, 22), color: "green", cmd: name }, { text: command, color: "muted" }]);
  }
  out.push([{ text: "  " + t.tabs, color: "muted" }]);
  out.push([{ text: "  " + t.keys, color: "muted" }]);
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
    return err(`zsh: ${copy(ctx.lang).unknown}: ${name}`, [didYouMean(ctx, `${verb} ${name}`)]);
  }
  const guess = closest(name, [...COMMAND_NAMES, ...Object.keys(PORTFOLIO_ALIASES)]);
  return err(`zsh: ${copy(ctx.lang).unknown}: ${name}`, guess ? [didYouMean(ctx, [guess, ...args].join(" "))] : [[{ text: copy(ctx.lang).type, color: "muted" }, { text: "help", color: "yellow", cmd: "help" }, { text: copy(ctx.lang).see, color: "muted" }]]);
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
    const extra = ctx.lang === "en" ? Object.keys(EN_ALIASES) : [];
    return matchCompletion(head, partial, [...names, ...Object.keys(PORTFOLIO_ALIASES), ...extra]);
  }

  const name = tokens[0].toLowerCase();
  if (Object.hasOwn(PORTFOLIO_ALIASES, name)) return { value: input };
  const command = aliasFor(name)?.split(" ")[0] ?? name;
  const args = tokens.slice(1);
  if (command === "lang" && !args.length) return matchCompletion(head, partial, ["en", "pt"]);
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
