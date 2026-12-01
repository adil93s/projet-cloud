# syntax=docker/dockerfile:1.7
# Front Next.js (sortie "standalone").
# Le build est fait pour chaque architecture cible : le bundle autonome embarque des modules
# natifs (sharp) propres à la plateforme.

FROM node:26.14.0-alpine3.24 AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

FROM node:26.14.0-alpine3.24 AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# --- Image d'exécution : uniquement le serveur autonome, utilisateur non root ---
FROM node:26.14.0-alpine3.24
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=8080 \
    HOSTNAME=0.0.0.0
COPY --from=build --chown=1000:1000 /app/.next/standalone ./
COPY --from=build --chown=1000:1000 /app/.next/static ./.next/static
COPY --from=build --chown=1000:1000 /app/public ./public
USER 1000:1000
EXPOSE 8080
CMD ["node", "server.js"]
