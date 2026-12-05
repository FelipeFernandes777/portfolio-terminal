import type { NextConfig } from "next";

// Site 100% estático: `npm run build` gera a pasta `out/`,
// que pode ir para Vercel, GitHub Pages ou qualquer CDN.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
