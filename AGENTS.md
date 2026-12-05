# AGENTS.md — instruções para o Codex

Projeto: portfólio do Felipe Fernandes (dev Backend & Cloud) em forma de **Terminal do macOS**.
Responsável técnico: **Claude**. O Codex implementa as tarefas abaixo e registra tudo em `CODEX_NOTES.md`.
Design de referência (Figma): https://www.figma.com/design/T2z0CwEHxNkqoUqTQDXNs8

## Regra de ouro do produto
É um terminal que **não exige saber terminal**. Quem filtra currículo muitas vezes não é dev:
tudo precisa ser clicável, erros viram sugestões e sempre existe o "modo visual" como saída.

## Stack e restrições
- Next.js (App Router) + TypeScript estrito + CSS puro (`src/app/globals.css`). **Sem Tailwind e sem libs de UI.**
- **Só front-end.** Sem backend, sem API routes. O build é estático (`output: "export"` → pasta `out/`).
- Não adicionar dependências de runtime. Dependências de dev só se a tarefa pedir (ex.: vitest).
- Textos da interface em português do Brasil.
- Fontes: JetBrains Mono (terminal) e Inter (modo visual), já carregadas em `layout.tsx` via `next/font`.
- Cores: use as variáveis CSS do `:root` (`--term-*`, `--doc-*`). Não escreva hex solto nos componentes.

## Arquitetura (não quebrar estes contratos sem combinar com o Claude)
```
content/                    conteúdo = sistema de arquivos do terminal
  _links.json               links/downloads da pasta (ex.: curriculo.pdf)
  <pasta>/_meta.json        { description, order } → aparece no ls -l
  <pasta>/README.md         aberto com cat (markdown reduzido, ver src/terminal/markdown.ts)
src/lib/content.ts          (servidor) lê content/ e monta a árvore DirNode
src/terminal/               motor puro, sem React
  types.ts                  Seg, Line, DirNode, FileNode, LinkNode, Path, Mode
  fs.ts                     getNode, resolvePath, pathUrl, relativePath...
  commands.ts               COMMANDS, runCommand(input, ctx) → Result, complete(), suggestionsFor()
  markdown.ts               mdToLines(md) → Line[]
  suggest.ts                levenshtein / closest (sugestão "você quis dizer")
src/components/
  Terminal.tsx              estado, animação de digitação, boot, histórico, Tab, contato
  TerminalApp.tsx           alterna terminal ↔ modo visual (salvo em localStorage)
  GuiView.tsx               MODO VISUAL — esqueleto, ver Tarefa 2
  SeoContent.tsx            HTML escondido para Google e leitores de tela
src/app/page.tsx            rota /
src/app/[...path]/page.tsx  uma rota estática por pasta (generateStaticParams)
src/config/profile.ts       dados pessoais (itens TODO: não inventar valores)
```
Fluxo: `runCommand` é puro e devolve `Result` (`lines`, `cwd`, `open`, `mode`, `contact`, `error`, `clear`).
O `Terminal.tsx` aplica o resultado. Novo comando = novo item em `COMMANDS` (com `group` e `summary`).

## Tarefas

### Tarefa 1 — Setup e build
1. `npm install`
2. `npm run typecheck` e `npm run build`. Corrija erros de tipo/build **sem mudar os contratos acima**.
   Se precisar mudar algo no motor, explique no `CODEX_NOTES.md`.
3. `git init`, commit inicial: `chore: estrutura inicial do portfólio terminal`.

### Tarefa 2 — Modo visual completo (`src/components/GuiView.tsx`)
Referência: Figma, seção "03 · Mobile e modo visual", tela "G1 · Modo visual (gui)".
- Mesmas props: `{ root: DirNode; onTerminal: () => void }`. Pode criar subcomponentes em `src/components/gui/`.
- Tema claro com tokens `--doc-*`, fonte `--sans`. Largura máx. 1200px, responsivo até 360px.
- Seções, todas geradas a partir de `root` e `profile` (nada de texto fixo duplicado):
  - **Nav**: `~/felipe` à esquerda; links âncora Projetos, Sobre, Experiência, Contato; botão escuro `>_ voltar ao terminal` (chama `onTerminal`).
  - **Hero**: label com `profile.role`, nome grande, stack + disponibilidade, botões "Baixar currículo" (`profile.resume`, download) e "Falar comigo" (`mailto:` com `profile.email`).
  - **Projetos**: um card por pasta de `content/projetos` com label, título (1º `#` do README), `description` do `_meta.json` e o comando equivalente `$ cd projetos/<nome>`. Clicar no card abre o case completo (README renderizado) num painel/expansão na mesma página. O comando no card leva ao terminal já naquela pasta: `history.pushState(null, "", pathUrl([...]))` e depois `onTerminal()`.
  - **Sobre**: `content/sobre/README.md` renderizado.
  - **Experiência**: `profile.timeline` como linha do tempo (itens `pending` com destaque amarelo discreto).
  - **Contato**: e-mail, LinkedIn e GitHub (só os que estiverem preenchidos) + currículo.
- Criar `src/components/gui/Markdown.tsx` que renderiza o **mesmo subconjunto** do `markdown.ts` como HTML semântico (h1–h3, p, ul/ol, strong, code, links; `cmd:` vira botão que roda o comando no terminal; blocos ```diagram/``` em `<pre>` com fundo escuro do terminal; linhas `[pendente]`/`[a escrever]` com destaque amarelo).
- Animações discretas: fade/slide ao entrar na tela (IntersectionObserver), hover com leve elevação nos cards. Respeitar `prefers-reduced-motion`.
- Acessibilidade: foco visível, contraste AA, botões reais (`<button>`), `aria-expanded` no card que expande.

### Tarefa 3 — Testes do motor
- Adicionar `vitest` como devDependency e script `"test": "vitest run"`.
- Testes em `src/terminal/__tests__/`: `resolvePath`, `relativePath`, `closest`, `mdToLines` (títulos, links, `cmd:`, blocos), `runCommand` (`ls`, `ls -l`, `cd` válido/ inválido com sugestão, `cd ..`, `cat` em pasta, comando inexistente com sugestão) e `complete`. Monte uma árvore pequena de teste à mão (não leia `content/`).
- `npm test` precisa passar.

### Tarefa 4 — Deixar rodando
- `npm run dev` na porta 3000 e deixar rodando para o Felipe ver em http://localhost:3000.

## Como entregar
- Um commit por tarefa (`feat:`, `test:`, `fix:`), mensagens em português.
- Atualize `CODEX_NOTES.md` ao fim de cada tarefa: o que fez, decisões, problemas, perguntas para o Claude.
- Não invente dados pessoais (datas, empresas, anos de experiência, links). Deixe `TODO`/`[pendente]`.

---

## Rodada 2 (pedido do Felipe, 05/12)

Contexto: o Claude atualizou o conteúdo com o currículo, o LinkedIn e o GitHub do Felipe
(`content/`, `src/config/profile.ts`, `public/curriculo.pdf`). Novas pastas: `content/indicacoes/`
(8 recomendações do LinkedIn, uma por arquivo) e `content/formacao/`. A pasta `k8s-aws-lab` virou
`k8s-homologacao`. `Pod.age` virou `Pod.where`. O `cd` agora devolve também a listagem da pasta.
Essas mudanças estão no disco **sem commit**.

### Tarefa 5 — Commitar e validar a base do Claude
1. Rode `npm run typecheck`, `npm test` e `npm run build`. Corrija o que quebrar por causa das mudanças acima
   (ex.: testes que esperavam `cd` sem `lines`, `projectLabels`, `age` → `where`).
2. Commit: `feat: conteúdo do currículo e LinkedIn, indicações e formação`.

### Tarefa 6 — Tab completo, estilo zsh (`src/terminal/commands.ts` → `complete`, `src/components/Terminal.tsx`)
- **Argumentos por comando:** `cd` → só pastas; `cat` → arquivos `.md`/`.txt` e pastas (para seguir o caminho);
  `open` → links, arquivos e pastas, mais os links da raiz (`curriculo.pdf`) de qualquer pasta;
  `git` → `log`; `kubectl` → `get pods`; `ls`/`tree` → pastas.
- **Tab repetido cicla** entre as opções (menu-complete): o 1º Tab completa o prefixo comum e lista as opções
  uma vez; os seguintes trocam a opção no prompt, com a atual destacada na lista. `Shift+Tab` volta, `Esc` cancela.
- **Texto fantasma:** quando houver um único complemento, mostrar o restante em cinza depois do cursor;
  `→` (seta direita) ou `Tab` aceita.
- **Celular:** não há Tab. Mostrar um botão `⇥ tab` ao lado do prompt (só em telas ≤ 720px e quando houver texto).
- `complete()` pode ganhar campos novos no retorno (ex.: `ghost`), sem quebrar quem já usa.
- Testes novos em `src/terminal/__tests__/` para cada caso acima.

### Tarefa 7 — Atalhos no terminal
- Aliases: `indicacoes` e `recomendacoes` → `cat ~/indicacoes/README.md`; `curriculo` → `open curriculo.pdf`;
  `linkedin` / `github` → abrem os links do `profile`.
- Incluir `cd indicacoes` nas sugestões da raiz (a barra mostra no máx. 5).

### Tarefa 8 — Modo visual: novas seções
- **Indicações** (âncora na nav, entre Experiência e Contato): cards com o trecho entre aspas “…” de cada
  item do `content/indicacoes/README.md`, nome, e a 2ª linha do `.md` (cargo · relação · data).
  Botão “ler completa” expande o texto inteiro (`aria-expanded`); link “Ver no LinkedIn”.
  Grid de 2 colunas no desktop, 1 no celular, animação de entrada como as outras seções.
- **Formação**: `content/formacao/README.md` renderizado.
- **Experiência**: manter a linha do tempo do `profile.timeline` e adicionar, em cada item, um link para abrir o
  arquivo correspondente de `content/experiencia/` (no próprio modo visual, expandindo).
- O hero passa a mostrar `profile.location` junto da disponibilidade.
- Tudo gerado a partir de `content/` e `profile`, sem texto fixo duplicado.

### Entrega
Um commit por tarefa, `npm test` + `npm run build` passando, `CODEX_NOTES.md` atualizado com uma seção
"Rodada 2", dev server rodando em http://localhost:3000.
