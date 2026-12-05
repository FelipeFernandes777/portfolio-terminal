import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { metadataBase } from "@/lib/metadata";
import { htmlLang, type Lang } from "@/i18n/locale";
import "./globals.css";

const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = { metadataBase };

export const viewport: Viewport = {
  themeColor: "#0B0E14",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export function SiteLayout({ children, lang }: { children: React.ReactNode; lang: Lang }) {
  const token = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN?.trim();
  return (
    <html lang={htmlLang(lang)} className={`${mono.variable} ${sans.variable}`}>
      <body>
        {children}
        {process.env.VERCEL === "1" && <Analytics />}
        {token && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token })}
          />
        )}
      </body>
    </html>
  );
}
