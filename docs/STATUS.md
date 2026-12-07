# Estado del proyecto — Letterboxd Match

> Última actualización: **2026-12-07**
> Leer al iniciar cada sesión. Actualizar al terminar un paso o al tomar una decisión nueva.
> Requerimientos del MVP: [Instrucciones-proyecto-Letterboxd-Match.md](Instrucciones-proyecto-Letterboxd-Match.md)

## Resumen

- **Hecho:** pasos 1 y 2. El proyecto está creado, desplegado en Vercel y conectado a Supabase con la tabla `matches`.
- **Próximo:** paso 3, el módulo de obtención de datos de Letterboxd (`src/lib/letterboxd/`).

## Progreso por paso

Orden tomado de la sección 10 de las instrucciones.

| # | Paso | Estado |
|---|---|---|
| 1 | Proyecto Next.js (App Router, JS) + despliegue en Vercel | ✅ Hecho |
| 2 | Proyecto Supabase + tabla `matches` | ✅ Hecho |
| 3 | Módulo aislado de Letterboxd (perfil + watchlist) | ⏳ Siguiente |
| 4 | Lógica de matching (intersección + orden por rating desc.) | ⏳ |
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
- ESLint 10 (`eslint-config-next` + `eslint-config-prettier`) y Prettier con `prettier-plugin-tailwindcss`

### Archivos clave
| Archivo | Qué es |
|---|---|
| [CLAUDE.md](../CLAUDE.md) | Reglas del proyecto para Claude (se carga en cada sesión). |
| [src/lib/supabase/server.js](../src/lib/supabase/server.js) | `getSupabase()`: cliente de Supabase con la secret key. Lleva `import "server-only"`, así que no se puede usar en el cliente. |
| [supabase/migrations/0001_create_matches.sql](../supabase/migrations/0001_create_matches.sql) | Tabla `matches` con RLS activado y sin políticas. ✅ Aplicada |
| [supabase/migrations/0002_grant_matches_service_role.sql](../supabase/migrations/0002_grant_matches_service_role.sql) | `GRANT select, insert` a `service_role` y `REVOKE` a `anon`/`authenticated`. ✅ Aplicada |
| [scripts/check-supabase.mjs](../scripts/check-supabase.mjs) | `npm run db:check`: valida la conexión y la tabla sin mostrar las credenciales. |
| [.env.example](../.env.example) | Variables necesarias. Los valores reales van en `.env`, que git ignora. |

### Comandos
`npm run dev` · `npm run build` · `npm run lint` · `npm run format` · `npm run format:check` · `npm run db:check`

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
| ESLint + Prettier; sin Vitest ni Zod por ahora | Se reconsideran cuando lleguemos al parser, al matching y a los endpoints. |
| Librería de scraping sin elegir aún | Se decide en el paso 3 (la recomendada es cheerio). |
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
- **Vercel:** cualquier cambio en las variables de entorno requiere un Redeploy, y las `NEXT_PUBLIC_*` se incrustan en el código durante el build.

## Pendientes inmediatos

- [x] **Rotar `SUPABASE_SECRET_KEY`**, que quedó expuesta en una selección del IDE. Rotada el 2026-12-07; `npm run db:check` OK con la key nueva.
- [x] **Agregar `NEXT_PUBLIC_SITE_URL`.** Hecho el 2026-12-07. En el paso 5 se decide si se sigue usando esta variable o la de sistema `VERCEL_PROJECT_PRODUCTION_URL`.
- [ ] **Anotar aquí el dominio de producción de Vercel:** `https://________.vercel.app`

## Próximo paso: paso 3, módulo de Letterboxd

**Objetivo:** `src/lib/letterboxd/` con una interfaz estable que entregue, para un username:
- **Perfil:** username, nombre visible y avatar.
- **Watchlist completa:** título, año, póster, rating general y URL de Letterboxd de cada película.

El resto de la app no debe conocer HTML, selectores ni URLs de Letterboxd.

**Antes de implementar:** revisar el HTML público actual de Letterboxd (perfil, watchlist, paginación y página de una película) y luego consultar con el usuario:
- **Librería de parseo:** la recomendada es cheerio.
- **Rating y póster:** probablemente la página de la watchlist no los incluye, lo que obligaría a pedir la página de cada película (N+1 peticiones). Hay que definir la estrategia, la concurrencia y si se usa caché.
- **Robustez:** cómo manejar paginación, timeouts, límites de acceso (rate limits) y cambios en el HTML.
- **Errores:** cómo distinguir un usuario que no existe de una watchlist privada o vacía.
- **Bloqueos:** riesgo de que Letterboxd bloquee las IPs de Vercel. Hay que probarlo desde el deploy apenas exista el módulo.
- **Tests:** si se suma Vitest para probar el parser con fixtures de HTML.

## Pasos siguientes (resumen)

- **4. Matching:** función pura de intersección de dos watchlists, ordenada por rating descendente. *A consultar:* el criterio para identificar la misma película (por ejemplo, el slug o el ID de Letterboxd).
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
