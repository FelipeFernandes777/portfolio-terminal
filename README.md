# portfolio-terminal

Portfólio de Felipe Fernandes em forma de Terminal do macOS. Next.js, só front-end, build estático.

## Rodar
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # gera out/ (site estático)
```

## Editar o conteúdo
Todo o conteúdo fica em `content/`. Cada pasta vira um diretório do terminal **e** uma URL:

| Arquivo | Para quê |
| --- | --- |
| `content/<pasta>/README.md` | texto aberto com `cat` |
| `content/<pasta>/_meta.json` | `description` (aparece no `ls -l`) e `order` |
| `content/<pasta>/_links.json` | links e downloads da pasta |
| `src/config/profile.ts` | nome, stack, e-mail, LinkedIn, GitHub, `git log`, `kubectl` |
| `public/curriculo.pdf` | **coloque aqui o seu currículo em PDF** |

Markdown aceito no `cat`: `# títulos`, `**destaque**`, `` `código` ``, `[link](https://...)`,
`[texto](cmd:cd projetos)` (comando clicável), listas, `> citação`, blocos ``` e ```diagram (texto entre `[colchetes]` ganha cor).
Linhas começando com `[pendente]` ou `[a escrever]` aparecem em amarelo: é o que falta escrever.

## Comandos
`ls [-l]`, `cd`, `cat`, `pwd`, `tree`, `open`, `whoami`, `contato`, `help`, `clear`, `gui`, `history`,
`git log`, `kubectl get pods`. Atalhos: Tab, ↑ ↓, Ctrl+L, Ctrl+C.

## Deploy
Vercel (importar o repositório) ou GitHub Pages (publicar a pasta `out/`).
