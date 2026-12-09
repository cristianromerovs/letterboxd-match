# Estado del proyecto — Letterboxd Match

> Última actualización: **2026-12-09**
> Leer al iniciar cada sesión. Actualizar al terminar un paso o al tomar una decisión nueva.
> Requerimientos del MVP: [Instrucciones-proyecto-Letterboxd-Match.md](Instrucciones-proyecto-Letterboxd-Match.md)

## Resumen

- **Hecho:** pasos 1 a 7 (commits `7201cff`, `654e31c`, `535265f`; paso 7 sin commit aún). Flujo completo probado en local: búsqueda → `/[uuid]` con carrusel.
- **Próximo:** paso 8 (favoritos con `localStorage`).

## Progreso por paso

Orden tomado de la sección 10 de las instrucciones.

| # | Paso | Estado |
|---|---|---|
| 1 | Proyecto Next.js (App Router, JS) + despliegue en Vercel | ✅ Hecho |
| 2 | Proyecto Supabase + tabla `matches` | ✅ Hecho |
| 3 | Módulo aislado de Letterboxd (perfil + watchlist) | ✅ Hecho |
| 4 | Lógica de matching (intersección + orden por rating desc.) | ✅ Hecho |
| 5 | `POST /api/matches` y `GET /api/matches/[id]` | ✅ Hecho |
| 6 | Pantalla inicial mobile-first (usuarios + confirmación de perfil) | ✅ Hecho |
| 7 | Página de resultado: carrusel + copiar enlace | ✅ Hecho |
| 8 | Favoritos con `localStorage` | ⏳ Siguiente |
| 9 | Manejo de errores y estado vacío | ⏳ |
| 10 | Revisión responsive y prueba del flujo completo | ⏳ |

## Lo que ya existe

### Stack instalado
- Next.js 16.5.1 (App Router, JavaScript, carpeta `src/`) y React 19.3.1
- Tailwind CSS 4.3.3, con la configuración en [globals.css](../src/app/globals.css)
- `@supabase/supabase-js` 2.x
- `cheerio` 1.x (parseo del HTML de Letterboxd)
- Tests con `node:test` (incluido en Node, sin dependencias): `npm test`
- `package.json` con `"type": "module"` (todo el código es ESM; Node lo necesita para correr los tests sin warnings)
- ESLint 10 (`eslint-config-next` + `eslint-config-prettier`) y Prettier con `prettier-plugin-tailwindcss`

### Archivos clave
| Archivo | Qué es |
|---|---|
| [CLAUDE.md](../CLAUDE.md) | Reglas del proyecto para Claude (se carga en cada sesión). |
| [src/lib/supabase/server.js](../src/lib/supabase/server.js) | `getSupabase()`: cliente de Supabase con la secret key. Lleva `import "server-only"`, así que no se puede usar en el cliente. |
| [supabase/migrations/0001_create_matches.sql](../supabase/migrations/0001_create_matches.sql) | Tabla `matches` con RLS activado y sin políticas. ✅ Aplicada |
| [supabase/migrations/0002_grant_matches_service_role.sql](../supabase/migrations/0002_grant_matches_service_role.sql) | `GRANT select, insert` a `service_role` y `REVOKE` a `anon`/`authenticated`. ✅ Aplicada |
| [src/lib/letterboxd/index.js](../src/lib/letterboxd/index.js) | Interfaz pública del módulo: `getProfile`, `getWatchlist`, `getFilmDetails`, `normalizeUsername`, `LetterboxdError` + `ERROR_CODES`. Hace los fetch (UA propio, timeout de 10 s, 5 en paralelo). |
| [src/lib/letterboxd/parse.js](../src/lib/letterboxd/parse.js) | Funciones puras de parseo (cheerio). Único archivo que conoce selectores de Letterboxd. |
| [src/lib/letterboxd/username.js](../src/lib/letterboxd/username.js) | `parseUsername(input)`: pura y sin código de servidor, se usa también en el navegador. Acepta username, `@usuario` y URL del perfil/watchlist. |
| [src/lib/letterboxd/parse.test.js](../src/lib/letterboxd/parse.test.js) | Tests del parser con páginas reales guardadas en `__fixtures__/` (excluidas de Prettier). |
| [src/app/api/letterboxd/[username]/route.js](../src/app/api/letterboxd/[username]/route.js) | `GET`: perfil para confirmar identidad. Se adelantó del paso 6 para probar el scraping desde Vercel. |
| [src/lib/matching/index.js](../src/lib/matching/index.js) | Funciones puras `intersectFilms(a, b)` (por `id`) y `sortByRating(films)`. Tests en `index.test.js`. |
| [src/lib/matches/index.js](../src/lib/matches/index.js) | Casos de uso: `createMatch(a, b)` (watchlists → intersección → detalles → orden → insert) y `getMatch(id)` (solo Supabase). `MatchError` + `MATCH_ERROR_CODES`. |
| [src/lib/api/errors.js](../src/lib/api/errors.js) | `errorResponse` y `handleApiError`: formato común de errores y tabla código → HTTP. |
| [src/app/api/matches/route.js](../src/app/api/matches/route.js) | `POST`: crea el match. `maxDuration = 60`. |
| [src/app/api/matches/[id]/route.js](../src/app/api/matches/[id]/route.js) | `GET`: snapshot por UUID. |
| [src/app/globals.css](../src/app/globals.css) | Tema oscuro fijo y utilidades `glass` (panel de vidrio) y `glass-inset` (campos). |
| [src/components/AmbientBackground.js](../src/components/AmbientBackground.js) | Fondo fijo con luces difusas (ámbar, rosa, índigo) + viñeta. Va en el layout. |
| [src/components/MatchForm.js](../src/components/MatchForm.js) | Formulario de la pantalla inicial: envía a `POST /api/matches`, navega a `/<uuid>`, muestra errores por campo o generales y el texto de "sin coincidencias". |
| [src/components/UserField.js](../src/components/UserField.js) | Campo de usuario con confirmación de perfil (debounce 600 ms, cancela peticiones anteriores, caché en memoria). Estados: vacío, inválido, cargando (skeleton), encontrado, error. |
| [src/app/[id]/page.js](../src/app/[id]/page.js) | Resultado del match: lee `getMatch(id)` directo (Server Component), dentro de `<Suspense>` con esqueleto. Usernames, cantidad, carrusel, copiar enlace, fecha del snapshot. |
| [src/app/[id]/not-found.js](../src/app/[id]/not-found.js) | "Match no encontrado" con botón al inicio. |
| [src/components/MovieCarousel.js](../src/components/MovieCarousel.js) | Carrusel con scroll nativo + `scroll-snap`, sin librería. Flechas solo con puntero fino (mouse/trackpad); en táctil se ocultan. En escritorio se alinea con el contenido y ocupa todo el ancho. |
| [src/components/MovieCard.js](../src/components/MovieCard.js) | Card: póster (`<img>` lazy), chip de rating translúcido, título y año. Abre Letterboxd en otra pestaña. |
| [src/components/CopyLinkButton.js](../src/components/CopyLinkButton.js) | Copia `location.href` con `navigator.clipboard`; muestra "¡Enlace copiado!" o un aviso si falla. |
| [scripts/check-supabase.mjs](../scripts/check-supabase.mjs) | `npm run db:check`: valida la conexión y la tabla sin mostrar las credenciales. |
| [.env.example](../.env.example) | Variables necesarias. Los valores reales van en `.env`, que git ignora. |

### Comandos
`npm run dev` · `npm run build` · `npm run lint` · `npm run format` · `npm run format:check` · `npm test` · `npm run db:check`

### Infraestructura
- **GitHub:** repo `letterboxd-match`, rama `main`.
- **Vercel:** proyecto importado desde GitHub, con deploy automático en cada push a `main`. Variables cargadas desde el dashboard: `SUPABASE_URL` y `SUPABASE_SECRET_KEY` (Sensitive). `NEXT_PUBLIC_SITE_URL` ya no se usa (se puede borrar de Vercel y del `.env`).
- **Supabase:** plan Free, tabla `public.matches`. Ojo: un proyecto Free se pausa tras una semana sin actividad.

## Decisiones tomadas

Se suman a las marcadas como [DECIDIDO] en las instrucciones.

| Decisión | Por qué |
|---|---|
| npm como gestor de paquetes | Es el único instalado; no suma herramientas. |
| Código dentro de `src/`, alias `@/` | Separa el código de la configuración. |
| Tailwind v4 sin shadcn/ui | Es mobile-first por defecto y simple; con shadcn serían más dependencias de las que el MVP necesita. |
| ESLint + Prettier; tests con `node:test` (sin Vitest); sin Zod por ahora | `node:test` no suma dependencias y alcanza para parser y matching. Zod se reconsidera en el paso 5. |
| cheerio para parsear el HTML de Letterboxd | Selectores legibles; más robusto que regex ante cambios menores del markup. |
| Perfil y watchlist salen de `/<usuario>/watchlist/` | La raíz del perfil (`/<usuario>/`) devuelve siempre 403 de Cloudflare; la watchlist trae también nombre visible y avatar. |
| Rating y póster se piden **solo para las coincidencias** (`/film/<slug>/`, JSON-LD) | La watchlist no los trae. Pedirlos para las listas completas serían cientos de peticiones. Sin caché por ahora. |
| Identificador de película = slug de Letterboxd (`id`) | Viene en la watchlist y forma la URL de la película. |
| User-Agent honesto (`LetterboxdMatch/0.1 ...`) | Letterboxd responde igual que con un UA de navegador. |
| Sin match parcial también en los detalles | Si falla la página de cualquier película coincidente, falla todo (el snapshot es permanente). Película sin rating aún → `rating: null` (no es error). |
| Formato de error de la API: `{ error: { code, message, username? } }` | Confirmado en el paso 5. `username` indica qué perfil falló. Códigos: INVALID_USERNAME / INVALID_REQUEST / SAME_USERNAME 400, USER_NOT_FOUND / MATCH_NOT_FOUND 404, WATCHLIST_UNAVAILABLE 422, FETCH_FAILED 502, BLOCKED 503, DATABASE_ERROR 500. |
| `POST /api/matches`: body `{ usernameA, usernameB }`; 201 `{ id, url, movieCount }`; sin coincidencias 200 `{ id: null, url: null, movieCount: 0 }` | Sin coincidencias no es un error. |
| Validación manual, sin Zod | Son dos campos y `normalizeUsername` ya valida el formato. |
| Mismo usuario en ambos campos → 400 `SAME_USERNAME` ("Ingresa dos usuarios distintos.") | Evita un snapshot que sería la watchlist completa de una persona. |
| URL compartible = origen de la petición + `/<uuid>` | Funciona en local, preview y producción sin configurar nada. Reemplaza a `NEXT_PUBLIC_SITE_URL`. |
| Snapshot: `username_a/b` = username canónico; `movies` = `[{ id, title, year, posterUrl, rating, url }]` ya ordenado | Solo datos públicos de las películas. |
| `GET /api/matches/[id]`: id que no es UUID v4 → 404 sin consultar la base | Evita el error de sintaxis de Postgres con ids inválidos. |
| Matching en `src/lib/matching/`; películas sin rating al final; empates por título (`localeCompare` es) | Orden determinista. Se intersecta antes de pedir detalles, y se ordena después. |
| Username: se quita `@` inicial y se pasa a minúsculas; válido `[a-z0-9_]{1,30}`. También se acepta la URL del perfil (`letterboxd.com/usuario/...`) | Evita inyección en la URL; cómodo en móvil, donde se copia el enlace. |
| Estilo visual: oscuro "cine" + vidrio translúcido inspirado en iOS; acento ámbar; tema oscuro fijo (sin modo claro) | Elegido por el usuario. Propio, sin marca ni colores de Letterboxd. |
| Confirmación de perfil mientras se escribe (debounce 600 ms) | Elegido por el usuario. |
| Botón "Buscar" habilitado con ambos campos llenos | La confirmación es informativa; los errores del POST se muestran en el campo que falló. |
| Componentes en `src/components/` | Supuesto simple. |
| Carrusel con CSS scroll-snap, sin librería; flechas solo con `(hover: hover) and (pointer: fine)` | Propuesta aprobada. Cero dependencias; táctil nativo en móvil. |
| Rating mostrado con 1 decimal y coma (`4,4`), en un chip sobre el póster; sin rating → `–` | Supuesto: igual que el estilo de Letterboxd. El orden usa el valor exacto. |
| `/[id]` lee el snapshot sin caché (`getMatch` directo, sin `use cache`) | Lo más simple. Los snapshots no cambian, así que se puede cachear más adelante si hace falta. |
| Las cards abren Letterboxd en otra pestaña (`target="_blank"`) | El match sigue abierto en la app (F4). |
| Avatar: `<img>` simple (sin `next/image`), agrandado a 144 px en el parser | Letterboxd/Gravatar ya lo entregan redimensionado; evita la cuota de optimización de imágenes de Vercel Hobby. Se desactiva `@next/next/no-img-element` solo en esa línea. |
| Secret key solo en el servidor; RLS activado sin políticas | Solo el backend toca la tabla, y con la key pública no hay acceso. |
| Backend solo con `select` + `insert` sobre `matches` | Los snapshots son estáticos y permanentes: no se editan ni se borran. |
| Migraciones SQL versionadas en `supabase/migrations/`, ejecutadas a mano en el SQL Editor | El esquema queda en el repo sin sumar el Supabase CLI. Nunca se edita una migración ya aplicada: se crea una nueva. |
| Variables locales en `.env`; en Vercel se cargan desde el dashboard | El `.env` nunca se sube al repo. |
| La tabla `matches` sigue el modelo sugerido en las instrucciones (7.6) | Agrega restricciones: `movie_count > 0`, `movies` debe ser un arreglo JSON, `id` sin default (el UUID se genera en el backend). |

## Aprendizajes y gotchas

- **Supabase no otorga permisos automáticos** sobre las tablas nuevas de `public` en los proyectos nuevos. Cada tabla nueva necesita su propio `GRANT` en una migración; si no, da el error `42501 permission denied`.
- **Next.js 16:** `cacheComponents: true` está activo, así que no hay que usar `export const dynamic`. `params` y `searchParams` son Promises. La documentación de esta versión está en `node_modules/next/dist/docs/`.
- **Las consultas HEAD de supabase-js** devuelven errores sin mensaje. Para diagnosticar, conviene una consulta normal.
- **Seguridad:** no seleccionar líneas del `.env` en VS Code mientras se usa Claude Code, porque la selección se le envía como contexto.
- **Vercel:** importar el repo desde la lista de repositorios (Add New → Project). Pegar la URL da "repository couldn't be found".
- **Letterboxd + Cloudflare (dic. 2026):** `/<usuario>/` y `/film/<slug>/json/` → 403 (desafío JS). `/<usuario>/watchlist/`, `/page/N/` y `/film/<slug>/` → 200. Usuario inexistente → 404 en la watchlist. 28 películas por página. En local: watchlist de 598 películas en ~1,4 s; 30 detalles en ~1,9 s; `POST /api/matches` real (cromerovs × oh_calamity, 24 coincidencias) en ~3,9 s.
- **`server-only` lo provee Next**, no está en `node_modules`: los módulos que lo importan no se pueden cargar con Node puro (por eso los tests apuntan a `parse.js`).
- **Capturas sin dependencias:** Chrome headless + protocolo DevTools con el `WebSocket` nativo de Node 23 (script en el scratchpad de la sesión). Sirve para revisar la UI en móvil/escritorio sin sumar Playwright.
- **`notFound()` dentro de `<Suspense>`:** como el esqueleto ya se envió, un UUID inexistente responde HTTP **200** (con la UI de no encontrado y `noindex`), no 404. Aceptable para el MVP.
- **Vercel:** cualquier cambio en las variables de entorno requiere un Redeploy, y las `NEXT_PUBLIC_*` se incrustan en el código durante el build.

## Pendientes inmediatos

- [x] **Rotar `SUPABASE_SECRET_KEY`**, que quedó expuesta en una selección del IDE. Rotada el 2026-12-07; `npm run db:check` OK con la key nueva.
- [x] **Agregar `NEXT_PUBLIC_SITE_URL`.** Hecho el 2026-12-07. En el paso 5 se reemplazó por el origen de la petición: ya no se usa y se puede borrar de Vercel.
- [x] **Dominio de producción de Vercel:** `https://letterboxd-match-jxyd.vercel.app`. Las URLs de cada deploy (`letterboxd-match-jxyd-<hash>.vercel.app`) tienen Vercel Authentication y dan 302 sin sesión. `letterboxd-match.vercel.app` **no** es nuestro.
- [x] **Probado en producción (2026-12-09):** `GET /api/letterboxd/cromerovs` 200; `POST /api/matches` 201 con 24 coincidencias en ~3,7 s. Cloudflare no bloquea a Vercel por ahora.

## Próximo paso: paso 8, favoritos

Favoritos individuales en `localStorage`: estrella en cada campo de usuario para agregar/quitar, lista de favoritos debajo del formulario y selección de dos favoritos para un match rápido. Se guardan username, nombre visible y avatar (los del perfil confirmado). *A consultar:* cómo se elige un favorito para cada campo (tocar el favorito llena el primer campo vacío, recomendado) y el diseño de la lista.

**Datos de prueba:** usuarios `cromerovs` y `oh_calamity` (24 coincidencias). Filas de prueba en `matches` (2026-12-09): `01f04e62-c3b0-4ee7-a851-644b74505db4` (local), `e4215acc-d080-43f0-99a1-46bb860d2f7e` (producción), `ca460c15-380b-42df-a2e5-e106e61ecc77` (local, desde la UI), `732ec04e-1273-4a40-847b-1633e4179cf4` y `29391854-8e1d-4435-a883-fe4c5c9a500b` (local, pruebas manuales). Borrar desde el SQL Editor si se quiere limpiar.

**Pendientes (no bloquean):**
- La acción "volver a buscar" en el estado sin coincidencias y el pulido de errores (incluido un `error.js` para fallas de la base): paso 9.
- Metadata dinámica de `/[uuid]` (título con los usernames al compartir el enlace): opcional, no está en el MVP.

**Pendientes conocidos del módulo (no bloquean):**
- Watchlist **privada**: no hubo un caso real para probar. Si la página no tiene la estructura esperada → `WATCHLIST_UNAVAILABLE`. Si Letterboxd la mostrara como lista vacía, se vería como "sin coincidencias". Revisar cuando aparezca un caso.
- **Watchlists muy grandes** (miles de películas = decenas de páginas): sin límite; `POST /api/matches` tiene `maxDuration = 60`.
- Si Letterboxd cambia el HTML: descargar páginas nuevas a `__fixtures__/`, correr `npm test` y ajustar `parse.js`.

## Pasos siguientes (resumen)

- **8. Favoritos:** en `localStorage`, para agregar, quitar y seleccionar dos perfiles.
- **9. Errores y estado vacío:** según la sección 6 de las instrucciones. Mostrar el texto exacto "No encontramos películas en común entre estos usuarios.".
- **10. QA:** revisión responsive en móvil, tablet y escritorio, y prueba del flujo completo en producción.

## Supuestos abiertos

Vienen de la sección 12 de las instrucciones.

- Nombre definitivo del producto.
- Dominio real (por ahora `*.vercel.app`).
- Diseño visual definitivo.
