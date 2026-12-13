import type { NextConfig } from "next";

/**
 * Für GitHub Pages wird die Website als statische Dateien exportiert.
 * Der Unterpfad (z. B. „/Maric-Tageszeitung“) wird im Workflow über
 * NEXT_PUBLIC_BASE_PATH gesetzt. Lokal (npm run dev) bleibt alles unverändert.
 */
const isPages = process.env.GITHUB_PAGES === "true";
const basePath = isPages ? process.env.NEXT_PUBLIC_BASE_PATH ?? "" : "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(isPages
    ? {
        output: "export",
        basePath,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
