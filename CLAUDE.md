@AGENTS.md

# Letterboxd Match

Aplicación web donde dos usuarios de Letterboxd descubren qué películas tienen en común en sus watchlists.
La fuente de verdad del producto es [docs/Instrucciones-proyecto-Letterboxd-Match.md](docs/Instrucciones-proyecto-Letterboxd-Match.md): léela antes de implementar cualquier funcionalidad.

## Forma de trabajo

- Avanzamos **paso a paso** hacia el MVP (orden en la sección 10 del documento). Implementa solo el paso acordado; no te adelantes a los siguientes.
- **Consulta antes de decidir** cualquier cosa que no esté marcada como [DECIDIDO] en el documento (librerías nuevas, esquema de datos, estructura de carpetas, UX). Propón una opción recomendada y espera confirmación.
- Si algo no está definido y no bloquea, usa la opción más simple y déjala anotada como supuesto.
- Prioridad: **simplicidad**. Es un MVP; evita la sobreingeniería, pero mantén los límites entre módulos limpios para poder escalar.
- No agregues dependencias sin consultarlo.
- Commits solo cuando se pidan.
- **Estado del proyecto:** al iniciar una sesión, lee [docs/STATUS.md](docs/STATUS.md). Al terminar un paso o tomar una decisión nueva, actualízalo (progreso, decisiones, pendientes y fecha).

## Stack [DECIDIDO]

- Next.js 16 (App Router) + React 19, **JavaScript puro: nunca TypeScript** (ni archivos `.ts`/`.tsx`).
- Backend con **Route Handlers** de Next.js (`src/app/api/**/route.js`). Sin backend separado.
- **Supabase PostgreSQL** con `@supabase/supabase-js`, consultas simples.
- **Tailwind CSS v4** (configuración CSS-first en `src/app/globals.css`, sin `tailwind.config.js`).
- Hosting en **Vercel**. Favoritos en **`localStorage`**.
- Prohibido en el MVP: Prisma, Express, Redis, microservicios, API independiente, autenticación, analytics complejos.

## Notas de Next.js 16 en este proyecto

- `cacheComponents: true` está activo en `next.config.mjs`: no uses `export const dynamic`; usa el modelo de Cache Components (`use cache`) si hace falta cachear.
- `params` y `searchParams` son Promises: `const { id } = await params`.
- Ante la duda, consulta `node_modules/next/dist/docs/` antes de escribir código (ver AGENTS.md).

## Reglas de negocio (no reinterpretar; detalle en la sección 5 del documento)

- Match = intersección de ambas watchlists. Orden: rating general de Letterboxd, descendente.
- Solo se muestra el rating **general** de Letterboxd, nunca ratings individuales.
- El UUID v4 se genera **en el backend** (`crypto.randomUUID()`) y **solo si hay al menos una coincidencia**.
- Snapshot estático y permanente: al abrir `/<uuid>` no se vuelve a consultar Letterboxd.
- Sin match parcial: si falla la watchlist de cualquiera de los dos, no se genera nada.
- El snapshot no guarda información privada ni innecesaria. Nunca pedir credenciales de Letterboxd.
- Texto exacto sin coincidencias: **"No encontramos películas en común entre estos usuarios."**

## Arquitectura

- **Todo acceso a Letterboxd vive aislado en `src/lib/letterboxd/`**, con una interfaz estable (perfil + watchlist). El resto de la app no conoce HTML, selectores ni URLs de Letterboxd; así se podrá cambiar a una API oficial sin tocar nada más.
- La lógica de matching (intersección + orden) es pura e independiente del scraping y de la base de datos.
- El acceso a Supabase solo ocurre en el servidor (Route Handlers / Server Components). La key secreta nunca usa el prefijo `NEXT_PUBLIC_` ni llega al cliente.
- Componentes: Server Components por defecto; `"use client"` solo donde haga falta interactividad o `localStorage`.
- Imports con el alias `@/` (apunta a `src/`).

## UI

- Todo el texto visible al usuario en **español**. `lang="es"`.
- **Mobile-first**: estilos base para móvil y breakpoints de Tailwind (`sm:`, `md:`, `lg:`) para ampliar. Responsive en todos los tamaños.
- Mensajes de error claros que indiquen qué perfil falló y, si se puede, por qué.

## Variables de entorno

Ver `.env.example`. Los valores reales van en `.env` (ignorado por git). Nunca leas ni muestres su contenido.

## Comandos

- `npm run dev`: servidor de desarrollo
- `npm run build`: build de producción
- `npm run lint`: ESLint (config de Next + `eslint-config-prettier`)
- `npm run format` / `npm run format:check`: Prettier (con orden de clases de Tailwind)

Antes de dar un paso por terminado: `npm run lint`, `npm run format:check` y `npm run build` sin errores.
