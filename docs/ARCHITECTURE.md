# Documento de Arquitectura — Reactivos Admin

**Versión:** 1.0  
**Fecha:** 4 de diciembre de 2026  
**Proyecto:** reactivos-admin  
**Estado:** Producción / Desarrollo

---

## 1. Visión general

**Reactivos Admin** es una aplicación web de administración de inventario de reactivos químicos. Permite gestionar edificios, estantes, reactivos, herramientas, gestores, usuarios, roles y una galería de medios. La frontend consume una API REST externa y se encarga de la autenticación, autorización, presentación de datos y experiencia de usuario.

La aplicación está construida con **Next.js 16** (App Router), **React 19**, **TypeScript 5** y **Tailwind CSS 4**, desplegada como salida `standalone` optimizada para contenedores Docker.

---

## 2. Stack tecnológico

| Categoría | Tecnología | Versión | Propósito |
|-----------|-----------|---------|-----------|
| Framework | Next.js | 16.4.6 | Framework de React con App Router, SSR/SSG, API routes |
| UI Library | React | 19.3.0 | Interfaz de usuario |
| Lenguaje | TypeScript | 5 | Tipado estático |
| Estilos | Tailwind CSS | 4.3.3 | CSS utilitario |
| Componentes UI | MUI (Material UI) | 9.6.0 | Componentes de interfaz preconstruidos |
| Gestión de estado | Zustand | 5.1.0 | Estado global ligero (auth, theme, UI, cookies) |
| Datos del servidor | TanStack Query | 5.108.4 | Caché, sincronización y mutaciones de datos API |
| Animaciones | Emotion | 11.14.x | CSS-in-JS para estilos dinámicos |
| Iconos | Phosphor Icons / Tabler Icons | 2.x / 3.x | Iconografía |
| JWT | jose | 6.2.18 | Firmado y verificación de tokens JSON Web |
| Cookies | js-cookie | 3.0.8 | Lectura/escritura de cookies del navegador |
| Internacionalización | i18n propio | — | Idiomas español e inglés |
| Gestor de paquetes | pnpm | 12.16.1 | Instalación y gestión de dependencias |
| Linter | ESLint | 9 | Análisis estático de código |
| Contenedores | Docker | — | Build multietapa, imagen standalone |

---

## 3. Arquitectura de capas

La aplicación sigue una arquitectura en capas sobre el App Router de Next.js, separando responsabilidades entre presentación, lógica de negocio, integración y estado.

```
┌─────────────────────────────────────────────────────────────┐
│                    Capa de Presentación                      │
│  src/app/  → Páginas, layouts, rutas del App Router         │
│  src/components/ → Componentes UI y de dominio              │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                    Capa de Lógica de Cliente                  │
│  src/hooks/ → Custom hooks (datos, sesión, tema, permisos)   │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                    Capa de Integración                        │
│  src/services/ → Servicios API por entidad                   │
│  src/lib/fetchWithAuth.ts → HTTP con refresco de JWT         │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                    Capa de Estado                             │
│  src/store/ → Stores de Zustand (auth, theme, ui, cookie)    │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                    Capa de Configuración                      │
│  src/config/ → env.ts, constants.ts, navigation.config.tsx   │
└─────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────┐
│                    Capa de Tipos                              │
│  src/types/ → Definiciones TypeScript por dominio           │
└─────────────────────────────────────────────────────────────┘
```

### 3.1 Capa de presentación (`src/app`)

Utiliza el **App Router** de Next.js con una mezcla de React Server Components (RSC) y Client Components.

**Rutas principales:**

| Ruta | Descripción |
|------|-------------|
| `/` | Página de inicio (landing) |
| `/login` | Página de autenticación |
| `/dashboard` | Panel principal de administración |
| `/dashboard/buildings` | Gestión de edificios (listado, crear, editar) |
| `/dashboard/reagents` | Gestión de reactivos químicos |
| `/dashboard/shelves` | Gestión de estantes |
| `/dashboard/tools` | Gestión de herramientas |
| `/dashboard/managers` | Gestión de gestores/responsables |
| `/dashboard/users` | Gestión de usuarios del sistema |
| `/dashboard/roles` | Gestión de roles y permisos |
| `/dashboard/gallery` | Galería de medios |
| `/dashboard/settings` | Configuración del sistema |

Archivos clave:
- `layout.tsx`: Layout raíz con todos los proveedores de contexto y metadata.
- `page.tsx`: Página de inicio.
- `error.tsx`: Manejo de errores de borde (error boundary).
- `not-found.tsx`: Página 404 personalizada.

### 3.2 Capa de componentes (`src/components`)

Componentes React organizados por dominio:

| Directorio | Contenido |
|------------|-----------|
| `auth/` | LoginForm, ProtectedRoute, RoleGuard, SessionExpiryModal, ForcePasswordChangeModal |

### 3.3 Capa de configuración (`src/config`)

Archivo | Responsabilidad
--------|----------------
`env.ts` | Lectura y validación de variables de entorno (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_LANDING_URL`) con valores por defecto.
`constants.ts` | Constantes de negocio: timeouts de sesión, límites de paginación, timeouts de API.
`navigation.config.tsx` | Configuración de navegación y menús laterales.

### 3.4 Capa de lógica de cliente (`src/hooks`)

Custom hooks que encapsulan lógica reutilizable:

| Hook | Propósito |
|------|-----------|
| `useAuth` | Autenticación, login, logout, sesión |
| `useBuildings` | CRUD de edificios |
| `useReagents` | CRUD de reactivos |
| `useShelves` | CRUD de estantes |
| `useTools` | CRUD de herramientas |
| `useManagers` | CRUD de gestores |
| `useUsers` | CRUD de usuarios |
| `useGallery` / `useGalleryLabels` | Galería y etiquetas de medios |
| `usePermissions` | Verificación de permisos y roles |
| `useTheme` | Gestión de tema (claro/oscuro/sistema) |
| `useSidebar` | Estado del sidebar lateral |
| `useStats` | Estadísticas del dashboard |
| `useSessionWatcher` | Vigilancia de expiración de sesión |
| `useCookieConsent` | Consentimiento de cookies |

### 3.5 Capa de integración (`src/services` + `src/lib`)

**`src/lib/fetchWithAuth.ts`** es el cliente HTTP centralizado. Características:

1. Incluye `credentials: 'include'` en todas las peticiones (envía cookies HTTP-only).
2. Ante respuesta `401`, intenta refrescar el token vía `POST /auth/refresh`.
3. Si el refresh tiene éxito, reintenta la petición original una vez.
4. Si el refresh falla, redirige a `/login`.
5. **Deduplicación de refresh**: múltiples peticiones fallidas simultáneas comparten una única promesa de refresco.

Cada servicio en `src/services/` (uno por dominio: `buildings.service.ts`, `reagents.service.ts`, `users.service.ts`, etc.) utiliza `fetchWithAuth` para comunicarse con la API backend.

### 3.6 Capa de estado (`src/store`)

Stones de Zustand para estado global de cliente:

| Store | Propósito |
|-------|-----------|
| `auth.store.ts` | Usuario autenticado, estado de autenticación, carga, logout |
| `theme.store.ts` | Tema visual (claro, oscuro, sistema) |
| `ui.store.ts` | Estado de UI general (modales, cargas globales) |
| `cookie.store.ts` | Estado de consentimiento de cookies |

### 3.7 Capa de tipos (`src/types`)

Definiciones TypeScript organizadas por dominio:

| Archivo | Contenido |
|---------|-----------|
| `api.types.ts` | Tipos genéricos de respuestas de API |
| `building.types.ts` | Interfaces de edificios |
| `reagent.types.ts` | Interfaces de reactivos químicos |
| `shelf.types.ts` | Interfaces de estantes |
| `tool.types.ts` | Interfaces de herramientas |
| `manager.types.ts` | Interfaces de gestores |
| `user.types.ts` | Interfaces de usuarios y `AuthUser` |
| `gallery.types.ts` | Interfaces de galería y etiquetas |

| `buildings/` | BuildingForm, building-meta |
| `common/` | FilterPanel, MediaGrid (componentes transversales) |
| `cookies/` | CookieConsent |
| `dashboard/` | Header, Sidebar, MobileSidebar |
| `gallery/` | GalleryForm |
| `managers/` | ManagerForm |
| `reagents/` | ReagentForm, reagent-meta |
| `roles/` | RoleModal |
| `shelves/` | ShelfForm |

---

## 4. Flujo de autenticación y seguridad

```
┌─────────┐     ┌──────────────────┐     ┌─────────────────┐
│ Cliente │────▶│  POST /auth/login│────▶│   Backend API   │
│ (Login) │     │  (cookies + JWT) │     │  (emite tokens) │
└─────────┘     └──────────────────┘     └─────────────────┘
       │                                            │
       │                                            │
       ▼                                            ▼
┌─────────────────────────────────────────────────────────┐
│  AuthProvider + useAuthStore (estado de sesión en cliente)│
└─────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│  fetchWithAuth → cada petición incluye cookies           │
│  Si 401 → tryRefreshToken() → POST /auth/refresh          │
│  Si refresh falla → redirección a /login                  │
└─────────────────────────────────────────────────────────┘
```

**Medidas de seguridad implementadas:**

1. **Cookies HTTP-only**: los tokens JWT no son accesibles desde JavaScript (protección contra XSS).
2. **Refresco automático de token**: rotación de access token mediante refresh token.
3. **Deduplicación de refresh**: evita llamadas redundantes al endpoint de renovación.
4. **Control de acceso basado en roles (RBAC)**: `RoleGuard` y `ProtectedRoute` restringen acceso a rutas según el rol del usuario.
5. **Expiración de sesión**: modal de cuenta atrás (60s) antes del vencimiento del token backend (5 horas).
6. **Redirección automática**: sesión inválida o expirada redirige a `/login`.

| `tools/` | ToolForm, tool-meta |
| `ui/` | Modal, ResponsiveTable, Skeleton, FileUpload, GalleryUpload |
| `users/` | UserModal |


---

## 5. Flujo de datos (request lifecycle)

```
Usuario interactúa con componente
           │
           ▼
    Custom Hook (ej. useReagents)
           │
           ▼
    Servicio (ej. reagents.service.ts)
           │
           ▼
    fetchWithAuth(url, options)
           │
    ┌──────┴──────┐
    │             │
    ▼             ▼
  Petición OK   Respuesta 401
    │             │
    ▼             ▼
  Datos al     tryRefreshToken()
  componente   (POST /auth/refresh)
    │             │
    │    ┌────────┴────────┐
    │    │                 │
    │    ▼                 ▼
    │  Refresh OK       Refresh falló
    │    │                 │
    │    ▼                 ▼
    │  Reintentar     Redirigir a /login
    │  petición original
    │
    ▼
Actualización de caché (TanStack Query)
           │
           ▼
    Re-render del componente con nuevos datos
```

---

## 6. Estructura de directorios detallada

```
reactivos-admin/
├── .github/workflows/      # CI/CD y seguridad (gitleaks, semgrep, protect-main)
├── docs/                   # Documentación del proyecto
├── public/                 # Asset estáticos (logos, imágenes)
├── src/
│   ├── app/                # App Router de Next.js
│   │   ├── layout.tsx      # Layout raíz + providers
│   │   ├── page.tsx        # Home
│   │   ├── login/          # Autenticación
│   │   ├── dashboard/      # Módulos administrativos
│   │   ├── error.tsx       # Error boundary
│   │   └── not-found.tsx   # 404
│   ├── components/         # Componentes React
│   ├── config/             # Configuración (env, constants, navigation)
│   ├── hooks/              # Custom hooks
│   ├── lib/                # Utilidades (fetchWithAuth, i18n)
│   ├── providers/          # Context providers (Auth, Theme, I18n, etc.)
│   ├── services/           # Servicios API por dominio
│   ├── store/              # Stores de Zustand
│   ├── styles/             # CSS modules y estilos globales
│   └── types/              # Tipos TypeScript
├── Dockerfile              # Build multietapa (standalone)
├── .dockerignore
├── docker-compose.yml      # Orquestación con healthcheck
├── next.config.ts          # Config Next.js (output: standalone, rewrites)
├── tsconfig.json           # Config TypeScript
├── package.json            # Dependencias y scripts
└── pnpm-lock.yaml          # Lockfile de dependencias
```


---

## 7. Decisiones de diseño clave

| Decisión | Justificación |
|----------|---------------|
| **Next.js `output: standalone`** | Genera una imagen Docker mínima y optimizada, ideal para contenedores y plataformas como Coolify. |
| **Zustand para estado global** | Ligero, sin boilerplate, fácil de integrar con TypeScript. |
| **TanStack Query** | Caché automático, invalidación de datos y manejo de estados de carga/error en peticiones API. |
| **fetchWithAuth centralizado** | Evita duplicar lógica de refresh de token en cada servicio; garantiza consistencia en el manejo de 401. |
| **Cookies HTTP-only para JWT** | Protege contra robos de token vía XSS. |
| **pnpm como gestor de paquetes** | Instalaciones más rápidas y estrictas con `frozen-lockfile`. |
| **Tailwind CSS 4** | Estilos utilitarios modernos con mejor rendimiento de compilación. |

---

## 8. Consideraciones de despliegue

### Variables de entorno requeridas

| Variable | Obligatoria | Descripción |
|----------|-------------|-------------|
| `NEXT_PUBLIC_API_URL` | Sí | URL base del backend API |
| `NEXT_PUBLIC_LANDING_URL` | No | URL de la aplicación de destino |

### Build de producción

```bash
pnpm build        # Genera .next/standalone (output standalone)
pnpm start        # Inicia el servidor de producción
```

### Docker

La imagen se construye en 4 etapas (`base`, `deps`, `builder`, `runner`) para minimizar el tamaño final y mejorar el cacheado de capas. El contenedor ejecuta la app como usuario no root (`nextjs`, uid/gid 1001) en el puerto 3000.

```bash
docker build -t reactivos-admin .
docker run -p 3000:3000 --env-file .env reactivos-admin
```

---

## 9. Próximas mejoras sugeridas

- Agregar tests unitarios y de integración (Jest + React Testing Library).
- Implementar generación de PDF para reportes de inventario.
- Agregar métricas de rendimiento (Web Vitals) en producción.
- Soporte para multiservidor con almacenamiento de sesiones en Redis.
- Documentación de API con OpenAPI/Swagger.

---

*Documento generado automáticamente basado en el análisis del código fuente del proyecto reactivos-admin.*

