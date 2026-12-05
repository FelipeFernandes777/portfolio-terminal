import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { profile } from "@/config/profile";
import "./globals.css";

const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-mono", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: `${profile.name} — ${profile.role}`,
  description: `Portfólio de ${profile.name}: ${profile.stack.join(", ")}. ${profile.availability}.`,
  openGraph: {
    title: `${profile.name} — ${profile.role}`,
    description: "Um portfólio que é um terminal. Digite help ou só clique.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0E14",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${mono.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
