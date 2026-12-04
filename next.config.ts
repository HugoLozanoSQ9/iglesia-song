import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentUpgrade: "security",
  },
  // La API lee estos archivos en runtime. Sin esto Vercel no los mete en la función.
  outputFileTracingIncludes: {
    "/api/ruta/sesiones": ["./docs/ruta-2028/**/*.md", "./docs/ruta-2028/**/*.json"],
    "/api/ruta/sesiones/[id]": ["./docs/ruta-2028/**/*.md", "./docs/ruta-2028/**/*.json"],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
