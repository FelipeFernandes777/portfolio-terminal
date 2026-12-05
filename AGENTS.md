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

---

## Rodada 3 (pedido do Felipe, 05/12 12h): mensagens mais bonitas e chamativas

Contexto: o Claude atualizou o conteúdo (sem commit): 9ª indicação (`igor-tamberi.md`), `indicacoes/README.md`
agora traz **todas as recomendações completas** (é para ser uma seção grande), cases do PuxaCRM, performance e K8s
mais abertos, e `src/config/banner.ts` (ASCII "FELIPE"). O conteúdo já usa a sintaxe nova abaixo, que ainda
não é renderizada. Implemente-a no terminal (`markdown.ts` + `LineView`/CSS) e no modo visual (`gui/Markdown.tsx`).

### Tarefa 9 — Sintaxe nova de Markdown (motor + terminal + modo visual + testes)
1. **Citação** (indicações):
   ```
   :::quote Nome | cargo · relação · data
   parágrafo 1

   parágrafo 2
   :::
   ```
   Terminal: bloco com barra vertical colorida à esquerda (CSS no bloco, não caractere repetido, para quebrar
   linha bem), aspas “ grandes no início, texto em `--term-text`, rodapé `— Nome` em amarelo negrito e o resto
   em cinza. Espaço entre citações. Modo visual: card grande com o texto completo **visível por padrão**
   (remova o "ler completa"), aspas decorativas, nome e cargo no rodapé, link para o LinkedIn.
2. **Badges** `[[Java]]` → chip com fundo `--term-selection`, borda e cor por hash do texto (paleta do terminal).
   No modo visual, pílulas.
3. **Callout** `> [!destaque] texto` (também `[!info]` e `[!pendente]`): caixa com borda e fundo levemente
   colorido (verde, azul, amarelo), ícone ★ / ℹ / ⚠ no início. No modo visual, mesmo estilo em tema claro.
4. **Barras** em bloco ```` ```bars ```` com linhas `rótulo | valor | unidade`: barra horizontal proporcional ao
   maior valor (até 40 colunas de `█`), a maior em vermelho, a menor em verde, as outras em amarelo, valor
   formatado no fim (ex.: `14,6 s`, `900 ms`, `30 ms`). Animação: a barra "cresce" ao aparecer. No modo visual,
   barras reais em CSS animadas ao entrar na tela.
5. `*itálico*` → itálico.
- Estender `Seg`/`Line` com o que precisar (ex.: `badge`, `italic`, um tipo de bloco por linha), mantendo
  compatibilidade. Testes para cada sintaxe nova.

### Tarefa 10 — Boot e mensagens mais chamativas
- **Banner** de `src/config/banner.ts` antes do `whoami` no boot: gradiente vertical (uma cor por linha:
  ciano → azul → roxo), aparece linha a linha. Em telas < 480px, trocar por uma versão compacta
  (`felipe@portfolio` grande em negrito). Comando `banner` mostra de novo.
- Logo abaixo do banner: linha com `profile.role` e badges da stack.
- **Títulos `#`** no `cat`: em vez de `# Texto`, mostrar o texto em negrito roxo com um sublinhado `━━━` do
  mesmo tamanho. `##`: `▸ Texto` em ciano negrito.
- **Erros**: prefixo `✖` vermelho; **sucesso** (ex.: contato enviado, download): `✔` verde.
- **Dica do boot** em caixa (`╭─ … ─╮`) com `help`, `gui` e "clique em qualquer item sublinhado".
- Sugestões: chips com ícone por tipo (📁 pasta, 📄 arquivo, ↗ link, ⚙ comando).
- Nada exagerado: precisa continuar legível e rápido. Respeitar `prefers-reduced-motion`.

### Tarefa 11 — Indicações em destaque
- Terminal: o comando `indicacoes` mostra o README completo (todas as citações).
- Modo visual: seção Indicações vira a maior da página, com as 9 citações completas em coluna única no
  celular e masonry de 2 colunas no desktop. Contador "9 recomendações" no topo (calculado, não fixo).
- Na raiz, a barra de sugestões continua com `cd indicacoes`.

### Entrega
Um commit por tarefa (o 1º incluindo o conteúdo do Claude), `npm test` + `npm run build` passando,
seção "Rodada 3" no `CODEX_NOTES.md`, dev server em http://localhost:3000.

---

## Rodada 4 (05/12 13h): pronto para publicar

Contexto: o Claude reescreveu, sem commit, `content/sobre/README.md`, os cases `performance-p99` e
`k8s-homologacao`, `experiencia/trade-arena.md` e `profile.ts` (novos pods). **Regra de sigilo:** esses textos
vêm de documentos internos da Trade Arena e foram sanitizados. Não adicione nomes de cluster, domínios, tabelas,
classes, tenants, SHAs, custos ou qualquer identificador interno.

### Tarefa 12 — Commitar o conteúdo
`npm run typecheck`, `npm test`, `npm run build`. Commit: `feat: cases detalhados da Trade Arena e sobre completo`.

### Tarefa 13 — Imagem de prévia (Open Graph) e metadados
- `src/app/opengraph-image.tsx` com `ImageResponse` (1200×630), gerada no build estático: fundo do terminal,
  barra com os 3 círculos, "FELIPE" grande em gradiente ciano→roxo, `profile.role`, badges da stack e
  `felipe@portfolio ~ %` com cursor. Versão por rota de projeto, se couber sem complicar.
- `metadataBase` a partir de `NEXT_PUBLIC_SITE_URL` (fallback `http://localhost:3000`), `twitter: summary_large_image`,
  `alternates.languages` (pt-BR/en), favicon simples `>_` (SVG).

### Tarefa 14 — Prints do PuxaCRM
- Capture **somente páginas públicas** de https://puxacrm.app (sem login, sem dados de clientes): seção inicial,
  funcionalidades e o que mais mostrar bem o produto. Desktop 1440×900 e celular 390×844. Use Playwright ou outra
  ferramenta local. Salve como `.webp` otimizado em `public/projetos/puxacrm/`.
- Sintaxe de imagem no Markdown: `![legenda](/caminho.webp)`.
  Terminal: miniatura inline (máx. 520px de largura, borda do terminal, legenda em cinza abaixo), clique abre em
  tamanho real num overlay com `Esc` para fechar. Modo visual: `<figure>` com legenda e o mesmo overlay.
- Acrescente uma seção `## Telas` no `content/projetos/puxacrm/README.md` com 3 a 5 prints e legendas curtas.

### Tarefa 15 — Versão em inglês
- Rotas `/en/...` espelhando as atuais (estáticas). `content/en/` com a mesma estrutura de `content/`;
  `src/lib/content.ts` lê por idioma. Textos de interface (help, erros, dicas, sugestões, modo visual) num
  dicionário `src/i18n/`.
- Comando `lang en` / `lang pt` + seletor `PT | EN` discreto na barra de título; escolha salva em `localStorage`;
  `<html lang>` correto e `hreflang`.
- **Tradução:** natural e profissional (não literal), termos técnicos em inglês, mesmo tom. Indicações:
  manter o texto **original em português** e adicionar abaixo uma tradução marcada "Translated from Portuguese".
- Testes para o carregamento por idioma e para `lang`.

### Tarefa 16 — Analytics gratuito e deploy
- Cloudflare Web Analytics: se `NEXT_PUBLIC_CF_BEACON_TOKEN` existir, incluir o beacon
  (`https://static.cloudflareinsights.com/beacon.min.js`) no layout; sem a variável, nada é carregado.
- README do repositório em inglês (com resumo em português): print do terminal, como rodar, como editar o conteúdo,
  arquitetura, testes e deploy na Vercel (plano Hobby) e no GitHub Pages.
- GitHub Actions `ci.yml`: typecheck, test e build em PR e push.
- `LICENSE`: MIT para o código e uma nota de que `content/` e `public/curriculo.pdf` são pessoais (todos os direitos reservados).
- Conferir que nada sensível vai para o repositório (sem `.env`, sem tokens).

### Entrega
Um commit por tarefa, tudo passando, seção "Rodada 4" no `CODEX_NOTES.md`, dev server em http://localhost:3000.

---

## Rodada 5 (a enviar depois da rodada 4)

### Tarefa 17 — Vercel Web Analytics
- O Felipe vai publicar na Vercel (plano Hobby: até 50 mil eventos/mês, sem cobrança; ao passar do limite a coleta só pausa).
- Adicionar `@vercel/analytics` e `<Analytics />` no layout. Manter o beacon da Cloudflare como opcional (só com a variável).
- Commitar também o conteúdo pendente do Claude (case de performance com números finais 116 ms / 40 ms,
  `profile.ts`, `public/curriculo.pdf` atualizado).

### Tarefa 18 — Repositório público no GitHub
1. Depois da tarefa 17, com `npm run typecheck`, `npm test` e `npm run build` passando e a árvore limpa.
2. Repositório **público** `FelipeFernandes777/portfolio-terminal` na conta do Felipe. Use `gh repo create
   FelipeFernandes777/portfolio-terminal --public --source . --remote origin --push` se o `gh` estiver autenticado;
   senão, informe exatamente o que falta (não peça nem digite senha ou token).
3. Descrição: "Portfólio de Felipe Fernandes em forma de terminal do macOS · Next.js · TypeScript · PT/EN".
   Topics: `portfolio`, `nextjs`, `typescript`, `terminal`, `react`.
4. Branch principal `main`, histórico completo preservado (sem squash). Confirme que a CI rodou no GitHub e
   registre o resultado e a URL do repositório no `CODEX_NOTES.md` (seção "Rodada 5").

---

## Rodada 6 — Publicar no GitHub Pages

### Tarefa 19
O Felipe decidiu publicar no **GitHub Pages** (a conta Vercel dele só tem o time do PuxaCRM, que não deve receber o portfólio).
1. Ativar o Pages no repositório `FelipeFernandes777/portfolio-terminal` com origem **GitHub Actions**
   (ex.: `gh api -X POST repos/FelipeFernandes777/portfolio-terminal/pages -f build_type=workflow`; se já existir, `PUT`).
2. Disparar o workflow de publicação no `main` e acompanhar até o fim (`gh run watch`).
3. Conferir no ar, em https://felipefernandes777.github.io/portfolio-terminal/: raiz, `/en/`, uma pasta de projeto,
   o currículo, as imagens do PuxaCRM, a prévia de compartilhamento e o 404. Tudo com o prefixo correto.
4. Colocar a URL do site no campo "Website" do repositório (`gh repo edit --homepage`) e no topo do README.
5. Commit + push do que mudar, CI verde, e seção "Rodada 6" no `CODEX_NOTES.md` com a URL e o resultado de cada verificação.
Não crie nem altere nada fora desse repositório.
