// O Next adiciona basePath a <Link>. URLs usadas diretamente pelo navegador precisam dele aqui.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function publicHref(href: string) {
  return href.startsWith("/") && !href.startsWith("//") ? base + href : href;
}

export function withoutBase(pathname: string) {
  if (pathname === base) return "/";
  return pathname.startsWith(base + "/") ? pathname.slice(base.length) : pathname;
}
