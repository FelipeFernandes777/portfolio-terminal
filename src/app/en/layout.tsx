import { SiteLayout } from "../site-layout";

export { metadata, viewport } from "../site-layout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout lang="en">{children}</SiteLayout>;
}
