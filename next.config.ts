import type { NextConfig } from "next";

// Site 100% estático: `npm run build` gera a pasta `out/`,
// que pode ir para Vercel, GitHub Pages ou qualquer CDN.
const nextConfig: NextConfig = {
  output: "export",
  // Os layouts PT e EN compartilham uma única página de erro estática.
  experimental: { globalNotFound: true },
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
