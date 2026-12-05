# Felipe Fernandes · Terminal portfolio

[**Abrir portfólio em português**](https://felipefernandes777.github.io/portfolio-terminal/) · [**View portfolio in English**](https://felipefernandes777.github.io/portfolio-terminal/en/)

A bilingual portfolio that behaves like a macOS terminal. Visitors can type commands, click files and suggestions, or switch to a visual page with the same projects, work history and recommendations. Next.js exports the whole site as static files.

![English terminal showing Felipe’s introduction, technology badges, folders and clickable suggestions](docs/terminal.webp)

**Resumo em português.** O portfólio funciona como um terminal do macOS e também tem um modo visual. Rode `npm ci` e `npm run dev` para abrir a versão em português em [localhost:3000](http://localhost:3000/). Use `lang en` ou o seletor PT/EN para trocar de idioma. O build gera o site estático em `out/`. No GitHub Pages, o fluxo de publicação configura `NEXT_PUBLIC_SITE_URL` automaticamente.

## Run locally

Use Node.js 24 and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [Portuguese](http://localhost:3000/) or [English](http://localhost:3000/en/). Try `help`, `cd projetos`, `cat puxacrm/README.md`, `indicacoes` or `gui`. Tab completes commands, Shift+Tab moves back through choices and the arrow keys recall history. The contact prompt prepares a draft in the visitor’s email app.

## Edit the portfolio

| Location | What to change |
| --- | --- |
| `content/` and `content/en/` | Portuguese and English files. Mirror folder and file names so language changes keep the same path. |
| `README.md` inside a content folder | The main text shown when opening its URL. |
| `_meta.json` | Folder description and display order. |
| `_links.json` | Public links and downloads available through `open`. |
| `content/indicacoes/` | Keep the full index and individual recommendations in sync. Preserve the Portuguese original above **Translated from Portuguese** in English. |
| `src/config/profile.ts` and `src/i18n/profile.ts` | Public profile, timeline, contact links and their English wording. |
| `src/i18n/pt.ts` and `src/i18n/en.ts` | Interface labels, command help, prompts and errors. |
| `public/curriculo.pdf` and `public/projetos/` | The Portuguese résumé and public project screenshots. |

The shared Markdown reader supports headings, lists, emphasis, inline code, links, clickable commands, diagrams and the blocks below. Images use local paths. Click a preview to enlarge it and press Esc to close.

````md
> [!destaque] A short result worth highlighting.

[[Java]] [[PostgreSQL]] · [Open the project](cmd:cd ~/projetos/puxacrm)

![Public product demo](/projetos/puxacrm/inicio.webp)

:::quote Name | Role · relationship · date
First paragraph.

Second paragraph.
:::

```bars
Before | 2400 | ms
After  | 120  | ms
```
````

Use `[!info]` and `[!pendente]` for other callouts. A `diagram` fence highlights labels in square brackets. Before publishing, review both languages, screenshots and the résumé. Keep employer details anonymized and use only material cleared for public sharing.

## Architecture

- `src/lib/content.ts` reads the selected directory tree at build time. Each folder becomes a terminal directory and a static URL. English adds `/en/`.
- `src/terminal/` contains the TypeScript command engine, completion, path resolution and Markdown parser. `runCommand` returns display lines and requested actions. The browser applies navigation, downloads and mode changes.
- `src/components/` renders the terminal, the visual interface and accessible page content. Both modes use the same files and image viewer. Language and view preferences live in the browser.
- `src/app/` provides the two language layouts, a shared static 404 page and the social previews. `src/lib/metadata.ts` generates canonical links, language alternatives and sharing tags. `src/app/globals.css` defines the theme.
- `next.config.ts` enables static export. Hosting only needs the contents of `out/`. The build needs network access for the fonts loaded by `next/font`.

## Test and build

```sh
npm run typecheck
npm test
npm run build
npm start
```

Vitest covers commands, completion, Markdown and language parity. The last command serves the finished export for a local root-path preview. The [CI workflow](.github/workflows/ci.yml) installs from the lockfile and runs the first three checks on pushes and pull requests.

## Configure a build

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Full public URL, including any repository subpath. Defaults to `http://localhost:3000`. Used for asset paths, canonical links, language links and social previews. |
| `NEXT_PUBLIC_CF_BEACON_TOKEN` | Optional public site token for [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/). Leave it unset to omit the script. |

Set these in the hosting project or in an ignored `.env.local` for local builds. Both values are public in the exported site. Never put API keys or account credentials here. Rebuild after changing them. If Cloudflare already injects its beacon, leave the token unset to avoid counting visits twice.

## Publish updates on GitHub Pages

GitHub Pages hosts this portfolio. The repository already uses **GitHub Actions** as its source in **Settings → Pages**.

1. Push the changes to `main` and check that CI passes.
2. In **Actions → [Publish to GitHub Pages](https://github.com/FelipeFernandes777/portfolio-terminal/actions/workflows/pages.yml)**, select **Run workflow** on `main`. Publication is manual.
3. After the deploy job finishes, check the [Portuguese homepage](https://felipefernandes777.github.io/portfolio-terminal/), [English homepage](https://felipefernandes777.github.io/portfolio-terminal/en/) and [résumé](https://felipefernandes777.github.io/portfolio-terminal/curriculo.pdf).

The [workflow](.github/workflows/pages.yml) reads the Pages URL, sets `NEXT_PUBLIC_SITE_URL`, runs the checks and deploys `out/`. The build derives the [Next.js base path](https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath) from that URL. Here the prefix is `/portfolio-terminal`. Run the workflow again after changing the site or its domain.

For optional Cloudflare analytics, add `NEXT_PUBLIC_CF_BEACON_TOKEN` as a repository Actions variable before publishing. The Pages build skips Vercel Analytics.

## Optional deployment on Vercel

1. Import the repository into a Vercel personal project and select the Next.js preset. Check the [Hobby plan terms](https://vercel.com/docs/plans/hobby) for your use.
2. Keep the repository root as the project root, use Node.js 24 and leave the Next.js build and output defaults in place.
3. Set `NEXT_PUBLIC_SITE_URL` to the production origin, for example `https://your-project.vercel.app`.
4. Enable [Web Analytics](https://vercel.com/docs/analytics/quickstart) in the Vercel project. Keep [system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables) exposed to the build. The shared layout loads Vercel Analytics for both languages when `VERCEL=1`. Cloudflare remains optional and independent.
5. Deploy, visit the site and check the Analytics dashboard for a page view. Open `/en/`, a nested project and the résumé. Check the page source for the final sharing URL. When adding a custom domain, update the URL and redeploy.

## License

The code uses the [MIT License](LICENSE). All rights to the personal material in `content/` and `public/curriculo.pdf` are reserved. Replace the profile, recommendations, résumé and product images before reusing the project.
