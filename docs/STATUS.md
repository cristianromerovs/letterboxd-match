# Estado del proyecto — Letterboxd Match

> Última actualización: **2026-12-09**
> Leer al iniciar cada sesión. Actualizar al terminar un paso o al tomar una decisión nueva.
> Requerimientos del MVP: [Instrucciones-proyecto-Letterboxd-Match.md](Instrucciones-proyecto-Letterboxd-Match.md)

## Resumen

- **Hecho:** pasos 1, 2 y 3. Módulo `src/lib/letterboxd/` + `GET /api/letterboxd/[username]`, probados en local.
- **Próximo:** verificar el endpoint desplegado en Vercel (riesgo de bloqueo de Cloudflare) y paso 4 (matching).

## Progreso por paso

Orden tomado de la sección 10 de las instrucciones.

| # | Paso | Estado |
|---|---|---|
| 1 | Proyecto Next.js (App Router, JS) + despliegue en Vercel | ✅ Hecho |
| 2 | Proyecto Supabase + tabla `matches` | ✅ Hecho |
| 3 | Módulo aislado de Letterboxd (perfil + watchlist) | ✅ Hecho |
| 4 | Lógica de matching (intersección + orden por rating desc.) | ⏳ Siguiente |
| 5 | `POST /api/matches` y `GET /api/matches/[id]` | ⏳ |
| 6 | Pantalla inicial mobile-first (usuarios + confirmación de perfil) | ⏳ |
| 7 | Página de resultado: carrusel + copiar enlace | ⏳ |
| 8 | Favoritos con `localStorage` | ⏳ |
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
| [src/lib/letterboxd/parse.test.js](../src/lib/letterboxd/parse.test.js) | Tests del parser con páginas reales guardadas en `__fixtures__/` (excluidas de Prettier). |
| [src/app/api/letterboxd/[username]/route.js](../src/app/api/letterboxd/[username]/route.js) | `GET`: perfil para confirmar identidad. Se adelantó del paso 6 para probar el scraping desde Vercel. |
| [scripts/check-supabase.mjs](../scripts/check-supabase.mjs) | `npm run db:check`: valida la conexión y la tabla sin mostrar las credenciales. |
| [.env.example](../.env.example) | Variables necesarias. Los valores reales van en `.env`, que git ignora. |

### Comandos
`npm run dev` · `npm run build` · `npm run lint` · `npm run format` · `npm run format:check` · `npm test` · `npm run db:check`

### Infraestructura
- **GitHub:** repo `letterboxd-match`, rama `main`.
- **Vercel:** proyecto importado desde GitHub, con deploy automático en cada push a `main`. Variables cargadas desde el dashboard: `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (Sensitive) y `NEXT_PUBLIC_SITE_URL`.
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
| Formato de error de la API: `{ error: { code, message } }` | Supuesto simple; se confirma en el paso 5. Códigos: INVALID_USERNAME 400, USER_NOT_FOUND 404, WATCHLIST_UNAVAILABLE 422, BLOCKED 503, FETCH_FAILED 502. |
| Username: se quita `@` inicial y se pasa a minúsculas; válido `[a-z0-9_]{1,30}` | Evita inyección en la URL y acepta "@Usuario". |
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
- **Letterboxd + Cloudflare (dic. 2026):** `/<usuario>/` y `/film/<slug>/json/` → 403 (desafío JS). `/<usuario>/watchlist/`, `/page/N/` y `/film/<slug>/` → 200. Usuario inexistente → 404 en la watchlist. 28 películas por página. En local: watchlist de 598 películas en ~1,4 s; 30 detalles en ~1,9 s.
- **`server-only` lo provee Next**, no está en `node_modules`: los módulos que lo importan no se pueden cargar con Node puro (por eso los tests apuntan a `parse.js`).
- **Vercel:** cualquier cambio en las variables de entorno requiere un Redeploy, y las `NEXT_PUBLIC_*` se incrustan en el código durante el build.

## Pendientes inmediatos

- [x] **Rotar `SUPABASE_SECRET_KEY`**, que quedó expuesta en una selección del IDE. Rotada el 2026-12-07; `npm run db:check` OK con la key nueva.
- [x] **Agregar `NEXT_PUBLIC_SITE_URL`.** Hecho el 2026-12-07. En el paso 5 se decide si se sigue usando esta variable o la de sistema `VERCEL_PROJECT_PRODUCTION_URL`.
- [ ] **Anotar aquí el dominio de producción de Vercel:** `https://________.vercel.app`

## Próximo paso: cerrar el paso 3 y pasar al 4

1. **Probar en Vercel:** hacer push y llamar `GET https://<dominio>/api/letterboxd/<usuario>` en producción. Si da 503 `BLOCKED`, Cloudflare está bloqueando las IPs de Vercel y hay que replantear la estrategia antes de seguir.
2. **Paso 4, matching:** función pura `intersección por id (slug) + orden por rating desc.`. *A consultar:* dónde ubicarla (propuesta: `src/lib/matching/`) y en qué posición van las películas con `rating: null` (propuesta: al final).

**Pendientes conocidos del módulo (no bloquean):**
- Watchlist **privada**: no hubo un caso real para probar. Si la página no tiene la estructura esperada → `WATCHLIST_UNAVAILABLE`. Si Letterboxd la mostrara como lista vacía, se vería como "sin coincidencias". Revisar cuando aparezca un caso.
- **Avatar** de 48 px (el que trae la watchlist). Puede verse borroso en pantallas retina; se evalúa en el paso 6.
- **Watchlists muy grandes** (miles de películas = decenas de páginas): sin límite por ahora. Evaluar `maxDuration` en el paso 5.
- Si Letterboxd cambia el HTML: descargar páginas nuevas a `__fixtures__/`, correr `npm test` y ajustar `parse.js`.

## Pasos siguientes (resumen)

- **4. Matching:** función pura de intersección de dos watchlists (por `id` = slug), ordenada por rating descendente. Flujo: `getWatchlist` ×2 → intersección → `getFilmDetails(coincidencias)` → orden.
- **5. Endpoints:** `POST /api/matches` (valida, obtiene ambas watchlists, calcula el match y, si hay coincidencias, guarda el snapshot y devuelve UUID + URL) y `GET /api/matches/[id]`. *A consultar:* validación de entradas (¿Zod?), formato de errores y origen del dominio para la URL.
- **6. Pantalla inicial:** dos campos de usuario con confirmación de perfil y `GET /api/letterboxd/[username]`. *A consultar:* diseño visual y comportamiento de la confirmación (al salir del campo, con debounce o con un botón).
- **7. Resultado `/[uuid]`:** carrusel horizontal, cards que abren Letterboxd y botón para copiar el enlace. *A consultar:* el estilo del carrusel (CSS scroll-snap o una librería).
- **8. Favoritos:** en `localStorage`, para agregar, quitar y seleccionar dos perfiles.
- **9. Errores y estado vacío:** según la sección 6 de las instrucciones. Mostrar el texto exacto "No encontramos películas en común entre estos usuarios.".
- **10. QA:** revisión responsive en móvil, tablet y escritorio, y prueba del flujo completo en producción.

## Supuestos abiertos

Vienen de la sección 12 de las instrucciones.

- Nombre definitivo del producto.
- Dominio real (por ahora `*.vercel.app`).
- Diseño visual definitivo.
