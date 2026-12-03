# Reactivos Admin

Panel de administración de inventario de reactivos químicos construido con [Next.js](https://nextjs.org) 16, [React](https://react.dev) 19 y [TypeScript](https://www.typescriptlang.org).

## 📋 Tabla de contenidos

- [Descripción](#descripción)
- [Stack tecnológico](#stack-tecnológico)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Requisitos previos](#requisitos-previos)
- [Instalación](#instalación)
- [Variables de entorno](#variables-de-entorno)
- [Scripts disponibles](#scripts-disponibles)
- [Arquitectura](#arquitectura)
- [Autenticación y seguridad](#autenticación-y-seguridad)
- [Docker](#docker)
- [Despliegue](#despliegue)
- [Contribución](#contribución)

## 📖 Descripción

**Reactivos Admin** es una aplicación de administración que permite gestionar el inventario de reactivos químicos de un laboratorio. Incluye módulos para el control de edificios, estantes, reactivos, herramientas, gestores, usuarios, roles y una galería de medios.

La aplicación consume una API REST externa (configurada mediante variables de entorno) y utiliza autenticación basada en cookies con JWT, refresco automático de tokens y control de acceso basado en roles (RBAC).

## 🛠 Stack tecnológico

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Framework | [Next.js](https://nextjs.org) | 16.4.6 |
| Librería UI | [React](https://react.dev) | 19.3.0 |
| Lenguaje | [TypeScript](https://www.typescriptlang.org) | 5 |
| Estilos | [Tailwind CSS](https://tailwindcss.com) | 4.3.3 |
| Componentes | [MUI (Material UI)](https://mui.com) | 9.6.0 |
| Gestión de estado | [Zustand](https://zustand-demo.pmnd.rs) | 5.1.0 |
| Datos del servidor | [TanStack Query](https://tanstack.com/query) | 5.108.4 |
| Iconos | [Phosphor Icons](https://phosphoricons.com) / [Tabler Icons](https://tabler-icons.io) | — |
| Animaciones | [Emotion](https://emotion.sh) | 11.14.x |
| JWT | [jose](https://github.com/panva/jose) | 6.2.18 |
| Cookies | [js-cookie](https://github.com/js-cookie/js-cookie) | 3.0.8 |
| Internacionalización | i18n propio (`src/lib/i18n`) | — |
| Linter | [ESLint](https://eslint.org) con `eslint-config-next` | 9 |
| Gestor de paquetes | [pnpm](https://pnpm.io) | 12.16.1 |


## 📁 Estructura del proyecto

```
reactivos-admin/
├── README.md
├── Dockerfile
├── .dockerignore
├── docker-compose.yml
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── .env
├── .env.example
├── .github/
│   └── workflows/
│       ├── gitleaks.yml
│       ├── protect-main.yml
│       └── semgrep.yml
├── public/
│   └── logos/                # Imágenes de marca (logo-quimica-*.png)
├── src/
│   ├── app/                  # Next.js App Router (rutas y layouts)
│   │   ├── layout.tsx        # Layout raíz con providers
│   │   ├── page.tsx          # Página de inicio
│   │   ├── login/            # Página de autenticación
│   │   ├── dashboard/        # Módulos del panel de administración
│   │   │   ├── page.tsx
│   │   │   ├── buildings/    # Gestión de edificios
│   │   │   ├── reagents/     # Gestión de reactivos
│   │   │   ├── shelves/      # Gestión de estantes
│   │   │   ├── tools/        # Gestión de herramientas
│   │   │   ├── managers/     # Gestión de gestores
│   │   │   ├── users/        # Gestión de usuarios
│   │   │   ├── roles/        # Gestión de roles
│   │   │   ├── gallery/      # Galería de medios
│   │   │   ├── gallery-labels/
│   │   │   └── settings/
│   │   ├── error.tsx
│   │   └── not-found.tsx
│   ├── components/           # Componentes React reutilizables
│   │   ├── auth/             # Login, ProtectedRoute, RoleGuard, modales de sesión
│   │   ├── buildings/
│   │   ├── common/           # Filtros, grillas de medios
│   │   ├── cookies/          # Consentimiento de cookies
│   │   ├── dashboard/        # Header, Sidebar, MobileSidebar
│   │   ├── gallery/
│   │   ├── managers/
│   │   ├── reagents/
│   │   ├── roles/
│   │   ├── shelves/
│   │   ├── tools/
│   │   ├── ui/               # Componentes base (Modal, Table, Skeleton, etc.)
│   │   └── users/
│   ├── config/               # Configuración de entorno y constantes

## 🏗 Arquitectura

El proyecto sigue una arquitectura en capas sobre el App Router de Next.js:

- **Capa de presentación** (`src/app`): páginas y layouts con React Server Components y Client Components.
- **Capa de componentes** (`src/components`): componentes UI, formularios, modales, tablas y componentes de dominio.
- **Capa de configuración** (`src/config`): variables de entorno, constantes de negocio y navegación.
- **Capa de lógica de cliente** (`src/hooks`): custom hooks para datos, sesión, tema, permisos, sidebar, etc.
- **Capa de integración** (`src/services`): servicios que llaman a la API usando `fetchWithAuth` (refresco automático de token).
- **Capa de estado** (`src/store`): stores de Zustand para autenticación, tema, UI y cookies.
- **Capa de utilidades** (`src/lib`): `fetchWithAuth` (cliente HTTP con renovación de JWT), utilidades varias e internacionalización.
- **Tipos** (`src/types`): definiciones TypeScript por dominio de negocio.

Consulta la documentación completa de arquitectura en `docs/architecture.md`.

## 🔐 Autenticación y seguridad

- Autenticación basada en **cookies HTTP-only** con JWT.
- **Refresco automático de token**: si una petición devuelve `401`, `fetchWithAuth` intenta renovar el acceso mediante `POST /auth/refresh` y reintenta la petición original una sola vez.
- **Deduplicación de renovación**: varias peticiones fallidas simultáneas comparten una única llamada de refresh.
- **Expiración de sesión**: cuenta atrás de 60 segundos antes del vencimiento del token backend (5 horas).
- **Control de acceso basado en roles (RBAC)**: `RoleGuard` protege rutas según el rol del usuario.
- **Redirección automática** a `/login` cuando la sesión es inválida o expirada.

## 🐳 Docker

El proyecto incluye archivos listos para contenerización:

- **`Dockerfile`**: build multietapa usando `node:20-alpine`, `output: 'standalone'` de Next.js y usuario no root (`nextjs`).
- **`.dockerignore`**: excluye `node_modules`, `.next`, `.env`, `.git`, etc.
- **`docker-compose.yml`**: orquestación con healthcheck y mapeo de puerto `3000:3000`.

```bash
# Construir la imagen
docker build -t reactivos-admin .

# Ejecutar el contenedor
docker run -p 3000:3000 --env-file .env reactivos-admin

# O con Docker Compose
docker compose up --build
```

## ☁️ Despliegue

### Vercel (recomendado)

[![Desplegar en Vercel](https://vercel.com/button)](https://vercel.com/new?utm_medium=template&utm_source=create-next-app&utm_campaign=create-next-app-readme)

Conecta el repositorio en Vercel y configura las variables de entorno `NEXT_PUBLIC_API_URL` y `NEXT_PUBLIC_LANDING_URL`.

### Coolify / Docker

El `Dockerfile` genera una imagen `standalone` optimizada para entornos como Coolify, Dokku o cualquier servidor con Docker.

## 🤝 Contribución

1. Crea una rama desde `main`: `git checkout -b feature/nombre`
2. Realiza tus cambios y asegúrate de que `pnpm lint` pase sin errores.
3. Abre un Pull Request hacia `main`.
4. Los cambios directos en `package.json` en `main` están bloqueados por el workflow de GitHub Actions (`protect-main.yml`).

---

Desarrollado con ❤️ para la gestión de inventario de reactivos químicos.

│   │   ├── env.ts            # Variables de entorno (API_URL, LANDING_URL)
│   │   ├── constants.ts      # Timeouts, paginación, sesiones
│   │   └── navigation.config.tsx
│   ├── hooks/                # Custom hooks (auth, CRUD, tema, permisos, etc.)
│   ├── lib/                  # Utilidades (fetchWithAuth, i18n)
│   ├── providers/            # Proveedores de contexto (Auth, Theme, I18n, etc.)
│   ├── services/             # Capa de servicios API (uno por entidad)
│   ├── store/                # Stores de Zustand (auth, theme, ui, cookie)
│   ├── styles/               # CSS modules y estilos globales
│   └── types/                # Tipos TypeScript por dominio
```

## ⚙️ Requisitos previos

- [Node.js](https://nodejs.org) 20 o superior
- [pnpm](https://pnpm.io) 12 o superior (gestor de paquetes oficial del proyecto)

## 🚀 Instalación

```bash
# Clonar el repositorio
git clone https://github.com/Giank15/reactivos-admin.git
cd reactivos-admin

# Instalar dependencias
pnpm install

# Copiar el archivo de entorno de ejemplo
cp .env.example .env

# Editar .env con tus valores (NEXT_PUBLIC_API_URL, NEXT_PUBLIC_LANDING_URL)
```

## 🌍 Variables de entorno

Crea un archivo `.env` en la raíz basado en `.env.example`:

| Variable | Descripción | Valor por defecto |
|----------|-------------|-------------------|
| `NEXT_PUBLIC_API_URL` | URL base de la API backend | `/api` |
| `NEXT_PUBLIC_LANDING_URL` | URL de la aplicación de destino (landing) | (vacío) |

Ejemplo de `.env`:

```env
NEXT_PUBLIC_API_URL=https://api.tudominio.com/api
NEXT_PUBLIC_LANDING_URL=https://app.tudominio.com
```

> Nota: `next.config.ts` incluye un `rewrite` que redirige `/api/:path*` hacia el backend configurado. Ajusta el `destination` si tu backend está en otra URL.

## 📜 Scripts disponibles

```bash
# Entorno de desarrollo (con Turbopack)
pnpm dev

# Build de producción (output standalone para Docker)
pnpm build

# Iniciar servidor de producción
pnpm start

# Ejecutar linter
pnpm lint
```

