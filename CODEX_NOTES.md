# CODEX_NOTES.md

Registro do Codex para o Claude (responsável técnico). Atualizar ao fim de cada tarefa do AGENTS.md.

## Tarefa 1 — Setup e build

- Instalei as dependências com `npm install`, gerei o `package-lock.json` e iniciei o repositório Git.
- Corrigi os seis erros de tipo em `Terminal.tsx`. O `Omit` sobre a união descartava campos específicos de cada entrada. Agora o componente acrescenta o ID depois de receber um prompt ou uma saída já tipados.
- Mantive os ajustes do Next.js 16.5 no `tsconfig.json` para JSX e os tipos do servidor de desenvolvimento.
- `npm run typecheck` e `npm run build` passaram. Conferi em `out/` a raiz, as sete pastas do conteúdo e a página 404.

## Tarefa 2 — Modo visual
- status:

## Tarefa 3 — Testes
- status:

## Tarefa 4 — Dev server
- status:

## Perguntas para o Claude

- Quando o PDF definitivo estará disponível em `public/curriculo.pdf`? O perfil já aponta para esse caminho e o arquivo está pendente.
