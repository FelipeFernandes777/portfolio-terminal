import type { pt } from "./pt";

export const en: typeof pt = {
  language: "Language",
  visual: "Visual mode",
  closeWindow: "Close? Maybe stay a little longer 😄",
  backTerminal: "back to terminal",
  nav: "Main navigation",
  resume: "Download résumé (Portuguese)",
  talk: "Contact me",
  project: "Project",
  closeProject: "Close project",
  openTerminal: "Open in terminal",
  show: "Show details",
  hide: "Hide details",
  one: "recommendation",
  many: "recommendations",
  linkedin: "View on LinkedIn",
  zoom: "Enlarge image",
  fit: "Fit to screen",
  actual: "Actual size",
  close: "Close",
  contents: "Contents of",
  back: "Back",
  portfolio: "Portfolio of",
  run: "Run",
  output: "Terminal output",
  suggested: "Suggested commands",
  suggestions: "suggestions",
  input: "Enter a command",
  suggestion: "Suggestion",
  accept: "Press Right Arrow or Tab to accept.",
  tab: "Tab, complete or move forward",
  options: "Command options",
  tip: "Tip",
  type: "Type ",
  see: " to see the commands",
  tipGui: " for visual mode, or click any underlined item.",
  contactStart: "Three quick questions to draft your message. ",
  cancelHint: "(Ctrl+C to cancel)",
  cancelled: "Message canceled.",
  required: "This field is required.",
  invalidEmail: "Check the email address and try again.",
  subject: "Portfolio inquiry",
  ready: "Your draft is ready. Review and send it in your email app.",
  fallback: "If it doesn’t open, email ",
  twoErrors: "Here are the available commands.",
  guess: "→ did you mean ",
  empty: "(empty)",
  noPrev: "no previous directory",
  noFile: "please specify a file",
  noOpen: "specify an item, for example open curriculo.pdf",
  missing: "no such file or directory",
  notDir: "not a directory",
  isDir: "is a directory",
  unknown: "command not found",
  unavailable: "profile unavailable",
  opening: "opening",
  download: "Download requested",
  dirs: "directories",
  files: "files",
  openingGui: "opening visual mode…",
  noHistory: "(empty history)",
  try: "try ",
  used: "USED IN",
  pods: "# Each pod represents a technology and shows where I used it.",
  exit: "Before you go, download my résumé in Portuguese with ",
  shortcuts: "SHORTCUTS",
  tabs: "Tab completes or advances  ·  Shift+Tab goes back  ·  Esc cancels  ·  → accepts",
  keys: "↑ ↓ history  ·  Ctrl+L clears  ·  Ctrl+C cancels",
  langUsage: "Use lang en or lang pt.",
  current: "Selected language",
  read: "Read this section",
  up: "Up one folder",
  resumeHint: "Download the résumé in Portuguese",
  sections: {
    projetos: "Projects",
    sobre: "About",
    experiencia: "Experience",
    indicacoes: "Recommendations",
    formacao: "Education",
    contato: "Contact"
  },
  groups: {
    nav: "NAVIGATION",
    contato: "CONTACT",
    info: "GENERAL",
    extra: "EXTRAS"
  },
  questions: {
    nome: "Your name",
    email: "Your email",
    mensagem: "Message"
  },
  projects: {
    puxacrm: "Featured project",
    "performance-p99": "Performance",
    "k8s-homologacao": "Infrastructure and observability"
  },
  commands: {
    ls: {
      usage: "ls [-l] [folder]",
      summary: "list the current folder"
    },
    cd: {
      usage: "cd <folder>",
      summary: "change folders (cd .. goes up, cd ~ goes home)"
    },
    cat: {
      usage: "cat <file>",
      summary: "read a file"
    },
    open: {
      usage: "open <item>",
      summary: "open a link or download a file"
    },
    pwd: {
      usage: "pwd",
      summary: "show the current path"
    },
    tree: {
      usage: "tree [folder]",
      summary: "list all folders and files"
    },
    banner: {
      usage: "banner",
      summary: "show Felipe’s introduction and tech stack"
    },
    whoami: {
      usage: "whoami",
      summary: "get to know Felipe"
    },
    contato: {
      usage: "contato",
      summary: "draft a message to Felipe"
    },
    linkedin: {
      usage: "linkedin",
      summary: "open Felipe’s LinkedIn profile"
    },
    github: {
      usage: "github",
      summary: "open Felipe’s GitHub profile"
    },
    help: {
      usage: "help",
      summary: "list commands"
    },
    clear: {
      usage: "clear",
      summary: "clear the screen (Ctrl+L)"
    },
    gui: {
      usage: "gui",
      summary: "open the visual portfolio"
    },
    history: {
      usage: "history",
      summary: "show previous commands"
    },
    git: {
      usage: "git log",
      summary: "explore Felipe’s career as a commit history"
    },
    kubectl: {
      usage: "kubectl get pods",
      summary: "see where Felipe has used each technology"
    },
    lang: {
      usage: "lang <en|pt>",
      summary: "switch languages while staying in this folder"
    }
  },
};
