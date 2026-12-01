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
  // En développement local uniquement (next dev) : /api est relayé vers les microservices lancés
  // avec "./mvnw spring-boot:run". Dans Kubernetes, c'est la gateway Istio qui route /api.
  async rewrites() {
    if (process.env.NODE_ENV === "production") return [];
    const catalog = process.env.CATALOG_URL ?? "http://localhost:8080";
    const booking = process.env.BOOKING_URL ?? "http://localhost:8081";
    return [
      { source: "/api/events", destination: `${catalog}/api/events` },
      { source: "/api/events/:path*", destination: `${catalog}/api/events/:path*` },
      { source: "/api/bookings", destination: `${booking}/api/bookings` },
      { source: "/api/bookings/:path*", destination: `${booking}/api/bookings/:path*` },
    ];
  },
};

export default nextConfig;
