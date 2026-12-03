# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# reactivos-admin — Dockerfile multietapa para Next.js (output: standalone)
# ---------------------------------------------------------------------------
# Imagen base: Alpine es ligera y suficiente para correr Node.js en producción.
FROM node:20-alpine AS base

# Habilita corepack y fija la versión de pnpm declarada en package.json.
RUN corepack enable && corepack prepare pnpm@12.16.1 --activate

# ---------------------------------------------------------------------------
# 1. dependencias (solo se reinstala si cambian package.json / pnpm-lock.yaml)
# ---------------------------------------------------------------------------
FROM base AS deps
WORKDIR /app

# Copia solo los archivos necesarios para resolver dependencias.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ---------------------------------------------------------------------------
# 2. builder (genera la build de producción standalone en .next/standalone)
# ---------------------------------------------------------------------------
FROM base AS builder
WORKDIR /app

# Node_modules desde la etapa de dependencias.
COPY --from=deps /app/node_modules ./node_modules

# Código fuente de la aplicación.
COPY . .

# Variables de entorno de tiempo de compilación (NEXT_PUBLIC_* se empaquetan
# en el bundle del cliente durante `next build`).
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_LANDING_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_LANDING_URL=$NEXT_PUBLIC_LANDING_URL

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

RUN pnpm build

# ---------------------------------------------------------------------------
# 3. runner (imagen final, contiene solo lo necesario para ejecutar la app)
# ---------------------------------------------------------------------------
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Puerto expuesto por Next.js.
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Usuario no root para ejecutar la aplicación (creado por Next.js standalone).
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Archivos estáticos públicos.
COPY --from=builder /app/public ./public

# Salida standalone de Next.js (incluye server.js).
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./

# Recursos estáticos compilados (CSS, JS, imágenes, fuentes, etc.).
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# ✅ SOLUCIÓN: Crear la carpeta de caché y darle permisos al usuario 'nextjs'
RUN mkdir -p .next/cache
RUN chown -R nextjs:nodejs .next
RUN chmod -R 777 .next/cache

# Cambiamos al usuario no root.
USER nextjs

# Ejecuta el servidor de Next.js generado en modo standalone.
CMD ["node", "server.js"]
