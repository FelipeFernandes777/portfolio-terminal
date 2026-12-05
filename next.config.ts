import type { NextConfig } from "next";

// A URL do GitHub Pages pode incluir a pasta do repositório.
const site = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
const basePath = site.pathname.replace(/\/+$/, "");

// Site 100% estático: `npm run build` gera a pasta `out/`,
// que pode ir para Vercel, GitHub Pages ou qualquer CDN.
const nextConfig: NextConfig = {
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // Os layouts PT e EN compartilham uma única página de erro estática.
  experimental: { globalNotFound: true },
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
