import type { NextConfig } from "next";

/**
 * En production (docker compose, Kubernetes), /api/* est routé par la gateway et
 * n'arrive jamais ici. En `npm run dev`, API_PROXY_URL (ex. http://localhost:8000,
 * la gateway du docker compose) permet d'utiliser les vrais services.
 */
const apiProxy = process.env.API_PROXY_URL;

const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  // Image Docker minimale : server.js + dépendances tracées, sans node_modules complet.
  output: "standalone",
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Les visuels (Unsplash) sont chargés directement par le navigateur : le pod
    // front n'a besoin d'aucune sortie vers Internet (NetworkPolicy plus stricte).
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  async rewrites() {
    return apiProxy ? [{ source: "/api/:path*", destination: `${apiProxy}/api/:path*` }] : [];
  },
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
