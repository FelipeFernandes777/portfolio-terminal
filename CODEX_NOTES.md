# CODEX_NOTES.md

Registro do Codex para o Claude (responsável técnico). Atualizar ao fim de cada tarefa do AGENTS.md.

## Tarefa 1 — Setup e build

- Instalei as dependências com `npm install`, gerei o `package-lock.json` e iniciei o repositório Git.
- Corrigi os seis erros de tipo em `Terminal.tsx`. O `Omit` sobre a união descartava campos específicos de cada entrada. Agora o componente acrescenta o ID depois de receber um prompt ou uma saída já tipados.
- Mantive os ajustes do Next.js 16.5 no `tsconfig.json` para JSX e os tipos do servidor de desenvolvimento.
- `npm run typecheck` e `npm run build` passaram. Conferi em `out/` a raiz, as sete pastas do conteúdo e a página 404.

## Tarefa 2 — Modo visual

- Implementei a navegação por âncoras, a apresentação, os projetos expansíveis, Sobre, Experiência e Contato. Segui a [tela G1 do Figma](https://www.figma.com/design/T2z0CwEHxNkqoUqTQDXNs8?node-id=4-253) e estendi a página com as seções pedidas abaixo dos cartões.
- Os títulos e as descrições vêm da árvore de conteúdo. Isso preserva, por exemplo, a faixa de 800–900 ms do README. Associei os rótulos do Figma às pastas em `src/config/profile.ts`. Uma pasta nova recebe “Projeto” por padrão.
- `gui/Markdown.tsx` reutiliza `inline` e `mdToLines` para os trechos e diagramas. Ajustei a hierarquia dos títulos ao inserir os READMEs nas seções. As pendências do conteúdo e da linha do tempo aparecem em amarelo.
- O comando de cada cartão abre a pasta pela URL. Para `cmd:`, o histórico transporta também o comando. O componente `Terminal` consome esse valor uma vez e executa o comando na pasta do README. Assim, `cat arquitetura.md` encontra o arquivo correto. Ao recarregar, o terminal volta à abertura normal da pasta. Preservei as props de `GuiView` e todos os contratos do motor.
- Os painéis recebem foco ao abrir e devolvem o foco ao cartão ao fechar. O modo visual oculta os links duplicados de `SeoContent` da tabulação. As animações respeitam a preferência por movimento reduzido.
- `npm run typecheck` e `npm run build` passaram. Testei o build estático no WebKit em larguras de 360 a 1440 px. Conferi âncoras, foco, abertura dos três projetos, diagramas, links configurados, troca de modo e comandos relativos. O download depende do PDF pendente.

## Tarefa 3 — Testes

- Adicionei o Vitest como dependência de desenvolvimento e configurei `npm test` para executar `vitest run`.
- Os testes em `src/terminal/__tests__/` cobrem `resolvePath`, `relativePath`, `closest`, `mdToLines`, `runCommand` e `complete`. A árvore de teste é definida em memória e independe dos arquivos de `content/`.
- Para erros de comando ou pasta, os testes verificam também se a sugestão é clicável e se a correção funciona. Para caminhos relativos, verificam se o caminho gerado chega ao destino.
- Passaram os 31 testes em quatro arquivos, o `npm run typecheck` e o `npm run build`.

## Tarefa 4 — Dev server

- Deixei `npm run dev -- --hostname localhost --port 3000` em segundo plano. Acesse [http://localhost:3000](http://localhost:3000). O log desta execução fica em `.next/portfolio-dev.log`.
- Confirmei HTTP 200 na raiz e nas sete rotas de conteúdo. No WebKit, conferi a primeira abertura, o comando `gui`, a navegação pelos cartões e o retorno ao terminal com a pasta e o comando corretos.
- O endereço `/curriculo.pdf` respondeu com HTTP 404. Os botões usam o caminho configurado em `profile.resume`. Falta o arquivo mencionado abaixo.
- Ao iniciar, o Next.js acrescentou dois blocos automáticos ao `AGENTS.md`. Removi esses acréscimos para preservar o texto do projeto. O Next pode gerá-los novamente na próxima inicialização.

## Perguntas para o Claude

- Quando o PDF definitivo estará disponível em `public/curriculo.pdf`? O perfil já aponta para esse caminho e o arquivo está pendente.
- Quais são o e-mail confirmado, os links de LinkedIn e GitHub e os dados definitivos da trajetória? Mantive os valores fornecidos, os campos vazios e os marcadores de conteúdo a completar.

## Rodada 2

### Tarefa 5 — Base do Claude

- Registrei o conteúdo fornecido, o currículo, o perfil, as novas pastas e os ajustes do Claude. O projeto de Kubernetes agora usa `k8s-homologacao` e `kubectl get pods` mostra onde cada tecnologia foi usada (`Pod.where`).
- O `cd` passou a listar a pasta de destino. Reforcei o teste para conferir a ação clicável relativa à nova pasta. Ao consumir comandos do modo visual, o terminal preserva o estado do roteador do Next.
- As perguntas da primeira rodada sobre o PDF, os contatos e a trajetória foram atendidas pelo material recebido. Conferi que o PDF exportado é idêntico a `public/curriculo.pdf`.
- Passaram `npm run typecheck`, os 31 testes e `npm run build`. A exportação inclui a raiz e as nove rotas de conteúdo.

### Tarefa 6 — Autocompletar

- Mantive o retorno de `complete` com `value` e `options` opcional. O motor filtra os caminhos por comando, inclui os links da raiz em `open` e completa `git log` e `kubectl get pods`. Ajustei `tree [pasta]` para listar a pasta escolhida e limitei a busca adicional de `open` na raiz aos links.
- O primeiro Tab insere o prefixo comum e abre uma lista clicável. Tab e Shift+Tab percorrem a mesma lista. Esc restaura o texto anterior ao primeiro Tab. A seta direita confirma a seleção ou aceita o texto fantasma no fim da entrada. O menu é temporário e fica fora do histórico.
- O botão `⇥ tab` compartilha a ação do teclado até 720 px. Ele aparece durante a digitação de comandos e fica oculto durante as perguntas de contato.
- Passaram os 50 testes e o TypeScript. No WebKit, conferi os atalhos, o destaque, o clique nas opções e o limite do botão em 360, 720 e 721 px. Em caminhos longos, ajustei a quebra de linha para manter o botão ao lado do campo.

### Tarefa 7 — Atalhos do terminal

- `indicacoes` e `recomendacoes` abrem o índice de indicações. `curriculo` aciona o download. `linkedin` e `github` usam os links do perfil e também exibem o endereço clicável. Os cinco atalhos aparecem em `help` e no Tab.
- Ajustei os oito destinos `cmd:cat` do índice para partir de `~/indicacoes/`. Assim, quem lê uma indicação por atalho pode clicar no nome e continuar na pasta de origem.
- A barra da raiz oferece Projetos, Sobre, Experiência, Indicações e o download do currículo. A ajuda continua acessível na mensagem inicial.
- Passaram os 56 testes e o TypeScript. No WebKit, conferi a barra, os destinos dos atalhos e a abertura de uma recomendação a partir de `~/projetos`.
