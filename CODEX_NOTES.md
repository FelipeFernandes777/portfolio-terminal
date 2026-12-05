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

### Tarefa 8 — Indicações, formação e experiência

- Incluí a localização do perfil na apresentação e as âncoras de Indicações e Formação. A navegação ocupa duas linhas de links nas telas mais estreitas.
- Os oito cartões seguem a ordem e os trechos de `content/indicacoes/README.md`. Cada arquivo fornece a segunda linha, os parágrafos completos e o destino de “Ver no LinkedIn”. Os links fornecidos levam à seção de recomendações do perfil. O botão de leitura expande o texto na página e expõe `aria-expanded`.
- Renderizei `content/formacao/README.md` com o componente de Markdown. Os detalhes de cada experiência também abrem na página. Acrescentei o campo opcional `TimelineItem.file` para associar cada período ao arquivo certo, pois a ordem da linha do tempo difere da ordem do índice. Os dois períodos de suporte compartilham `suporte-ti.md`.
- No WebKit, comparei os oito cartões e os 24 parágrafos expandidos com o conteúdo original. Verifiquei os cinco itens da trajetória, os links para projetos, o certificado e a grade em uma e duas colunas. Testei a exportação de 360 a 1440 px.

### Entrega da rodada 2

- Passaram `npm run typecheck`, `npm test` (56 testes em cinco arquivos) e `npm run build`.
- Mantive o servidor de desenvolvimento em [localhost:3000](http://localhost:3000). As dez páginas e o currículo responderam com HTTP 200. O PDF servido e o exportado são idênticos ao original.
- As quatro tarefas foram concluídas. Os vínculos dos períodos de suporte e os destinos do LinkedIn seguem os arquivos fornecidos.

## Rodada 3

### Tarefa 9 — Markdown nos dois modos

- Incluí o conteúdo e as instruções do Claude, a nona indicação, os três cases e a arte de `src/config/banner.ts`. O terminal e o modo visual compartilham a leitura dos blocos e a formatação dos valores.
- Acrescentei os campos opcionais `Seg.italic`, `Seg.badge` e `Seg.block`. O primeiro trecho identifica linhas com apresentação especial, para manter parágrafos e assinatura na mesma citação e desenhar a borda em CSS. `Line` continua sendo um vetor de segmentos. As assinaturas de `runCommand` e `Result` foram preservadas.
- Os cartões mostram o texto integral do índice e usam a URL da seção de recomendações do LinkedIn que ele fornece. Removi a expansão por clique. A cor de cada tecnologia vem do texto do badge.
- As barras comparam segundos e milissegundos na mesma escala. Para manter os valores positivos pequenos visíveis, o mínimo é um bloco no terminal e dois pixels no modo visual. A animação ocorre quando a barra entra na tela e respeita a redução de movimento. Blocos de dados inválidos continuam legíveis como texto.
- Passaram o TypeScript e os 65 testes. No WebKit, conferi os cartões, o case de desempenho e as larguras das barras em 360 e 1120 px. Usei Menlo com alternativa monoespaçada para o glifo `█`, que ultrapassava a coluna no celular. Sem dúvidas pendentes nesta tarefa.

### Tarefa 10 — Abertura e mensagens do terminal

- A raiz exibe a arte do Claude, o cargo e os badges antes de `whoami`. Abaixo de 480 px aparece o usuário e o host do perfil. O novo comando `banner` repete a apresentação e está no Tab e em `help`. Os acessos diretos às pastas continuam abrindo o conteúdo pedido.
- Estendi os valores de `Seg.block` para banner, perfil, título e dica. Isso permite ocultar a repetição do perfil só no `whoami` automático. O comando manual continua completo. Os títulos de primeiro nível usam um traço por caractere e os de segundo nível ganham ▸.
- A dica tem atalhos clicáveis para `help` e `gui`. As sugestões ganharam ícones. Clareei o cinza secundário para facilitar a leitura. A preferência de movimento reduzido também dispensa as pausas da abertura, a rolagem suave e o piscar do cursor.
- Erros usam ✖ e ações bem-sucedidas usam ✔. O site consegue confirmar o preparo do e-mail e a solicitação do download. O envio e a gravação dependem do aplicativo e do navegador.
- Passaram os 68 testes e o TypeScript. No WebKit, conferi a apresentação em 360, 479, 480 e 1200 px, a repetição do banner, os títulos, os erros e os dois botões da dica. Interceptei o download e o `mailto:` no teste para verificar as ações sem abrir aplicativos externos. Sem dúvidas pendentes.

### Tarefa 11 — Indicações em destaque

- O contador do modo visual usa o total de blocos de citação do índice, com singular e plural. A seção é a maior da página. Até 760 px, os cartões ficam em uma coluna. Acima disso, o navegador equilibra duas colunas, mantendo cada cartão inteiro e a ordem de leitura de cima para baixo.
- Mantive `cd indicacoes` na barra da raiz. Os comandos `indicacoes` e `recomendacoes` já abriam o README inteiro. Acrescentei testes para garantir que os dois preservem todas as citações e seus parágrafos mesmo fora da pasta.
- O terminal posiciona a leitura no início da saída com título ou citação. Ao digitar, a rolagem volta ao prompt. Limitei a rolagem à janela para que a animação inicial não desloque a linha do comando no celular.
- No WebKit, comparei os 25 parágrafos das nove indicações com o índice, incluindo assinaturas e destinos do LinkedIn. Conferi a abertura por comando, por clique e por [acesso direto](http://localhost:3000/indicacoes/). Testei a disposição dos cartões entre 360 e 1440 px, inclusive na exportação estática.

### Entrega da rodada 3

- Passaram `npm run typecheck`, `npm test` (70 testes) e `npm run build`. As dez páginas e o currículo responderam com HTTP 200. O PDF servido e o exportado são idênticos ao original.
- O servidor de desenvolvimento segue em [localhost:3000](http://localhost:3000). Encerrei o servidor temporário usado para testar a exportação.
- Durante a rodada apareceu uma edição em `content/sobre/README.md`. Deixei essa alteração intacta e fora dos três commits. Ela já aparece no servidor local e no build que validei.
- Sem dúvidas pendentes.

## Rodada 4

### Tarefa 12 — Conteúdo recebido

- Registrei as instruções e as versões fornecidas de Sobre, dos dois cases, da experiência e do perfil. Preservei os textos sanitizados pelo Claude.
- Passaram `npm run typecheck`, os 70 testes e `npm run build`. Sem dúvidas nesta tarefa.

### Tarefa 13 — Prévia de compartilhamento

- A imagem de 1200 × 630 usa `ImageResponse`, a paleta do terminal e o perfil. O build gera a versão geral e uma para cada projeto com o título público do README. Os metadados apontam para arquivos com extensão PNG para que hospedagens estáticas identifiquem o formato.
- Incluí o ícone SVG, o cartão grande do Twitter, URLs canônicas e versões alternativas em pt-BR e inglês. A origem vem de `NEXT_PUBLIC_SITE_URL`, com fallback local. Os destinos em inglês serão gerados na tarefa 15.
- Conferi a imagem renderizada e as tags no HTML exportado. O TypeScript e o build passaram.

### Tarefa 14 — Telas públicas do PuxaCRM

- Capturei somente a página inicial de [puxacrm.app](https://puxacrm.app/), em uma sessão isolada do WebKit, sem login. As telas mostram a animação e os exemplos ilustrativos da página comercial. Não acessei contas, conversas ou registros de clientes.
- Incluí cinco WebPs no case, dois de 1440 × 900 e três de 390 × 844. A sintaxe de imagem aceita caminhos locais. Estendi `Seg` com `src` opcional e o tipo de bloco `image` para transportar a legenda e o caminho.
- O mesmo diálogo nativo nos dois modos oferece ajuste à tela, tamanho real, fechamento por Esc ou botão e retorno do foco à miniatura.
- Conferi dimensões, abertura, tamanho real, fechamento e foco no WebKit. Passaram o TypeScript, os 71 testes e o build.

### Tarefa 15 — Inglês

- O carregador separa `content/` e `content/en/`. Os mesmos caminhos e nomes de arquivos funcionam nos dois idiomas. A versão inglesa usa o prefixo `/en/`. Cada indicação preserva o original e traz a tradução identificada logo abaixo. O download continua sendo o currículo em português.
- Centralizei as mensagens em `src/i18n/`. Acrescentei `lang` opcional a `Ctx` e `Result` para o motor escolher mensagens e solicitar a navegação sem acessar o navegador. O padrão continua em português. O campo opcional `Seg.lang` identifica o original para leitores de tela.
- `lang en`, `lang pt` e os dois seletores mantêm a pasta. A preferência em `localStorage` vale na entrada pela raiz. Links diretos preservam o idioma da URL. O inglês também aceita `contact`, `resume` e `recommendations`.
- Os dois layouts geram o atributo HTML de idioma no build. Ativei a opção experimental `globalNotFound` do Next para preservar uma página 404 comum. O Next avisa sobre a origem ao processar a imagem automática da raiz. Com uma origem de teste, conferi no HTML das 20 páginas que as URLs canônicas, os alternates e as imagens de compartilhamento usam a origem configurada.
- Passaram o TypeScript, os 78 testes e o build. Conferi no WebKit a troca por comando e seletor, a persistência, os dois modos e os 25 parágrafos originais em português.
- Durante a tarefa, o Claude atualizou o case, a experiência, o perfil e o PDF e reservou esses arquivos para a rodada 5. Alinhei a tradução aos números finais de 116 ms e 40 ms e preservei as edições dele sem commit.

### Tarefa 16 — Analytics, publicação e licença

- O layout inclui o script do Cloudflare Web Analytics apenas quando `NEXT_PUBLIC_CF_BEACON_TOKEN` tem valor. Testei com um identificador fictício no HTML local. Cada documento tinha um único beacon. Sem a variável, nenhum carregava o script. Não enviei eventos para uma conta de analytics.
- O [README](README.md) em inglês, com resumo em português e captura da exportação, cobre edição, arquitetura, testes, Vercel Hobby e GitHub Pages. A URL pública completa define também o prefixo para uma instalação em subpasta. Testei navegação, troca de idioma, imagens e PDF sob `/portfolio-terminal/`.
- A CI roda em push e pull request. A publicação no Pages é manual e usa a URL configurada pelo GitHub. Validei o YAML dos dois fluxos. Reproduzi instalação, tipos, testes e build em uma cópia limpa dos arquivos preparados para commit. Não executei os fluxos no GitHub nem publiquei o site.
- A [licença](LICENSE) atribui o código a Felipe Fernandes sob MIT. Os respectivos titulares reservam os direitos sobre o conteúdo pessoal, incluindo as traduções e o currículo.
- Conferi os arquivos destinados ao Git, o histórico local e o texto do currículo com padrões de credenciais. A única ocorrência sinalizada era a leitura de `process.env.NEXT_PUBLIC_CF_BEACON_TOKEN`. Não encontrei credenciais pelos padrões pesquisados nem arquivos `.env` versionados. O identificador público do beacon deve ser configurado no provedor.

### Entrega da rodada 4

- Passaram `npm run typecheck`, `npm test` (78 testes) e `npm run build`. A exportação final usa os arquivos atuais da pasta e a origem local padrão, sem identificador de teste.
- Mantive [localhost:3000](http://localhost:3000/) em execução. As 20 páginas e os 14 arquivos verificados responderam com HTTP 200. Conferi os idiomas e comparei o PDF e os cinco WebPs servidos com os originais e a exportação.
- Antes da publicação, configurar `NEXT_PUBLIC_SITE_URL` com a URL definitiva e incluir as revisões pendentes do Claude. Os cinco commits desta rodada deixam separadas as edições reservadas para a próxima. Removi apenas o trecho automático que o Next anexou ao AGENTS durante o reinício. Sem outras dúvidas.

## Rodada 5

### Tarefa 17 — Vercel Web Analytics e conteúdo revisado

- Integrei `@vercel/analytics/next` no layout compartilhado por PT, EN e 404. O build inclui `<Analytics />` quando a Vercel fornece `VERCEL=1`. Assim o GitHub Pages e o servidor local evitam requisitar o script da Vercel. A Cloudflare continua independente e exige `NEXT_PUBLIC_CF_BEACON_TOKEN` com valor.
- Incluí as revisões do Claude no perfil, no currículo, na experiência e no case de performance. Conferi no PDF os tempos de 116 ms com cache frio e 40 ms com cache quente. Os contratos do terminal permanecem iguais.
- Passaram `npm run typecheck`, os 78 testes e `npm run build`. Simulei o ambiente da Vercel com o beacon opcional de teste. Cada um dos 23 documentos exportados incluiu uma instância do Analytics e um beacon. Repeti o build padrão e confirmei que nenhum dos dois ficou ativo.
- O Next avisou sobre a origem local das imagens no build padrão. Conferi os metadados das 20 páginas em PT e EN. Para publicar o site, definir `NEXT_PUBLIC_SITE_URL` com a origem final, ativar [Web Analytics](https://vercel.com/docs/analytics/quickstart) no painel da Vercel e fazer o deploy conforme o [README](README.md). A coleta em produção depende dessa etapa.

### Tarefa 18 — Repositório público e CI

- Publiquei [FelipeFernandes777/portfolio-terminal](https://github.com/FelipeFernandes777/portfolio-terminal) na conta confirmada pelo GitHub CLI. A branch padrão é `main`. Conferi a visibilidade pública, a descrição solicitada e os tópicos `portfolio`, `nextjs`, `typescript`, `terminal` e `react`.
- Antes do envio, a árvore estava limpa e as três verificações locais passaram. A busca por padrões de credenciais nos arquivos, no histórico e no texto do currículo não apontou segredos. Nenhum arquivo `.env` estava versionado.
- Comparei os 17 commits do primeiro envio com o histórico local. Todos foram preservados. Este registro segue em um commit separado.
- **A CI passou** no [primeiro push de `c992953`](https://github.com/FelipeFernandes777/portfolio-terminal/actions/runs/47542735685). O job `verify` concluiu `npm ci`, `npm run typecheck`, `npm test` e `npm run build` com sucesso. As [execuções de main](https://github.com/FelipeFernandes777/portfolio-terminal/actions/workflows/ci.yml?query=branch%3Amain) mostram também o resultado de cada atualização posterior.
- A publicação desta rodada cobre o código no GitHub. O deploy do site e a ativação da coleta na Vercel ficam com o Felipe. Mantive [localhost:3000](http://localhost:3000/) em execução e conferi HTTP 200 nas 20 páginas e em 14 arquivos, incluindo o currículo atualizado.

## Rodada 6

### Tarefa 19 — Publicação no GitHub Pages

- O site está no ar em [https://felipefernandes777.github.io/portfolio-terminal/](https://felipefernandes777.github.io/portfolio-terminal/). Ativei **GitHub Actions** como origem do Pages e confirmei HTTPS e o prefixo `/portfolio-terminal/`.
- Disparei o [workflow de publicação](https://github.com/FelipeFernandes777/portfolio-terminal/actions/runs/47543873419) em `main` no commit `854912d`. Os jobs de build e deploy passaram. O build instalou as dependências, validou os tipos, passou nos 78 testes e gerou a exportação estática.
- Conferi a URL no campo **Website** do repositório e coloquei os links PT e EN no topo do [README](README.md). O commit desta rodada atualiza apenas documentação. Para publicar futuras mudanças no site, executar novamente **Publish to GitHub Pages** em `main`. A publicação continua manual.

| Verificação em produção | Resultado |
| --- | --- |
| [Raiz em português](https://felipefernandes777.github.io/portfolio-terminal/) e [versão inglesa](https://felipefernandes777.github.io/portfolio-terminal/en/) | HTTP 200, com `pt-BR` e `en` respectivamente. As 20 páginas responderam com HTTP 200. Conferi o prefixo nos links internos, canônicos, alternativos e recursos do HTML. Os 14 recursos distintos responderam com HTTP 200. |
| [Projeto PuxaCRM](https://felipefernandes777.github.io/portfolio-terminal/projetos/puxacrm/) | Abri a pasta pelo terminal e li o case. A troca para [inglês](https://felipefernandes777.github.io/portfolio-terminal/en/projetos/puxacrm/) e a volta ao português preservaram a pasta e o prefixo. |
| [Currículo](https://felipefernandes777.github.io/portfolio-terminal/curriculo.pdf) | HTTP 200, tipo PDF e conteúdo idêntico ao arquivo do repositório. |
| Imagens do PuxaCRM | Os cinco WebPs responderam com HTTP 200 e coincidiram byte a byte com os originais. Conferi as miniaturas no navegador e abri e fechei a ampliação. |
| [Prévia da página inicial](https://felipefernandes777.github.io/portfolio-terminal/previews/portfolio.png) e demais prévias | Os endereços Open Graph e Twitter apontam para o site publicado. Os oito PNGs responderam com HTTP 200 e medem 1200 × 630 pixels. |
| Página 404 | Uma rota inexistente em subpasta retornou HTTP 404 com a mensagem bilíngue e `noindex`. Os links de retorno para PT e EN mantiveram o prefixo e responderam com HTTP 200. |

A [CI do commit publicado](https://github.com/FelipeFernandes777/portfolio-terminal/actions/runs/47542844283) passou. O indicador abaixo acompanha o último push em `main`, incluindo o registro desta rodada.

[![CI de main](https://github.com/FelipeFernandes777/portfolio-terminal/actions/workflows/ci.yml/badge.svg?branch=main&event=push)](https://github.com/FelipeFernandes777/portfolio-terminal/actions/workflows/ci.yml?query=branch%3Amain+event%3Apush)
