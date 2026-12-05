import { projectLabels } from "../config/profile";

export const pt = {
  language: "Idioma",
  visual: "Modo visual",
  closeWindow: "fechar? melhor não 😄",
  backTerminal: "voltar ao terminal",
  nav: "Navegação principal",
  resume: "Baixar currículo",
  talk: "Falar comigo",
  project: "Projeto",
  closeProject: "Fechar projeto",
  openTerminal: "Abrir no terminal",
  show: "Ver detalhes",
  hide: "Ocultar detalhes",
  one: "recomendação",
  many: "recomendações",
  linkedin: "Ver no LinkedIn",
  zoom: "Ampliar imagem",
  fit: "Ajustar à tela",
  actual: "Tamanho real",
  close: "Fechar",
  contents: "Conteúdo de",
  back: "Voltar",
  portfolio: "Portfólio de",
  run: "Executar",
  output: "Saída do terminal",
  suggested: "Comandos sugeridos",
  suggestions: "sugestões",
  input: "Digite um comando",
  suggestion: "Sugestão",
  accept: "Use a seta direita ou Tab para aceitar.",
  tab: "Tab, completar ou avançar",
  options: "Opções do comando",
  tip: "Dica",
  type: "Digite ",
  see: " para ver os comandos",
  tipGui: " para abrir o modo visual ou clique em qualquer item sublinhado.",
  contactStart: "Vamos lá, são 3 perguntas rápidas. ",
  cancelHint: "(Ctrl+C cancela)",
  cancelled: "Contato cancelado.",
  required: "Esse campo é obrigatório.",
  invalidEmail: "Confira o endereço de e-mail e tente de novo.",
  subject: "Contato pelo portfólio",
  ready: "Mensagem pronta. Confira e envie no seu app de e-mail.",
  fallback: "Se não abrir, escreva direto para ",
  twoErrors: "Veja os comandos disponíveis abaixo.",
  guess: "→ você quis dizer ",
  empty: "(vazio)",
  noPrev: "não há diretório anterior",
  noFile: "falta o nome do arquivo",
  noOpen: "diga o que abrir, por exemplo open curriculo.pdf",
  missing: "arquivo ou pasta não encontrado",
  notDir: "não é uma pasta",
  isDir: "é uma pasta",
  unknown: "comando não encontrado",
  unavailable: "perfil indisponível",
  opening: "abrindo",
  download: "Download solicitado",
  dirs: "diretórios",
  files: "arquivos",
  openingGui: "abrindo o modo visual…",
  noHistory: "(histórico vazio)",
  try: "tente ",
  used: "USADO EM",
  pods: "# Cada pod representa uma tecnologia e mostra onde ela foi usada.",
  exit: "Antes de sair, você pode levar o currículo com ",
  shortcuts: "ATALHOS",
  tabs: "Tab completa e avança  ·  Shift+Tab volta  ·  Esc cancela  ·  → aceita",
  keys: "↑ ↓ histórico  ·  Ctrl+L limpa  ·  Ctrl+C cancela",
  langUsage: "Use lang en ou lang pt.",
  current: "Idioma selecionado",
  read: "Ler esta seção",
  up: "Voltar uma pasta",
  resumeHint: "Baixar o currículo",
  sections: {
    projetos: "Projetos",
    sobre: "Sobre",
    experiencia: "Experiência",
    indicacoes: "Indicações",
    formacao: "Formação",
    contato: "Contato"
  },
  groups: {
    nav: "NAVEGAÇÃO",
    contato: "CONTATO",
    info: "GERAL",
    extra: "EXTRAS"
  },
  questions: {
    nome: "Seu nome",
    email: "Seu e-mail",
    mensagem: "Mensagem"
  },
  projects: projectLabels,
  commands: {
    ls: {
      usage: "ls [-l] [pasta]",
      summary: "lista o diretório atual"
    },
    cd: {
      usage: "cd <pasta>",
      summary: "entra numa pasta  (cd .. volta, cd ~ vai pro início)"
    },
    cat: {
      usage: "cat <arquivo>",
      summary: "abre um arquivo"
    },
    open: {
      usage: "open <item>",
      summary: "abre um link ou baixa um arquivo"
    },
    pwd: {
      usage: "pwd",
      summary: "mostra onde você está"
    },
    tree: {
      usage: "tree [pasta]",
      summary: "mostra todas as pastas e arquivos"
    },
    banner: {
      usage: "banner",
      summary: "mostra a apresentação e a stack do Felipe"
    },
    whoami: {
      usage: "whoami",
      summary: "quem é o Felipe"
    },
    contato: {
      usage: "contato",
      summary: "manda uma mensagem pro Felipe"
    },
    help: {
      usage: "help",
      summary: "lista os comandos"
    },
    clear: {
      usage: "clear",
      summary: "limpa a tela  (Ctrl+L)"
    },
    gui: {
      usage: "gui",
      summary: "abre o modo visual (página comum)"
    },
    history: {
      usage: "history",
      summary: "comandos que você já rodou"
    },
    git: {
      usage: "git log",
      summary: "a trajetória do Felipe em commits"
    },
    kubectl: {
      usage: "kubectl get pods",
      summary: "a stack rodando como serviços"
    },
    linkedin: {
      usage: "linkedin",
      summary: "abre o perfil no LinkedIn"
    },
    github: {
      usage: "github",
      summary: "abre o perfil no GitHub"
    },
    lang: {
      usage: "lang <en|pt>",
      summary: "troca o idioma mantendo a pasta atual"
    }
  },
};
