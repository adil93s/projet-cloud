import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Serveur Node minimal autonome (.next/standalone) : image Docker légère
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // En développement local uniquement : /api est relayé vers la gateway (ex. https://localhost:8443).
  // Dans Kubernetes, c'est la gateway Istio qui route /api vers les microservices.
  async rewrites() {
    const target = process.env.API_PROXY_TARGET;
    return target ? [{ source: "/api/:path*", destination: `${target}/api/:path*` }] : [];
  },
};

export default nextConfig;
