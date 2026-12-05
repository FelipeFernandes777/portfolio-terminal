import { SiteLayout } from "./site-layout";
import NotFound from "./(pt)/not-found";

import { metadataBase } from "@/lib/metadata";

export { viewport } from "./site-layout";
export const metadata = {
  metadataBase,
  title: "404 · Página não encontrada / Page not found",
  robots: { index: false },
  openGraph: { images: [] },
  twitter: { images: [] },
};

export default function GlobalNotFound() {
  return <SiteLayout lang="pt"><NotFound /></SiteLayout>;
}
