# Letterboxd Match — Instrucciones para iniciar el proyecto

> **Destinatario de este documento:** un LLM (o desarrollador) que debe comenzar a construir el proyecto.
> **Origen:** fase de discovery conversada con el dueño del producto. Todo lo marcado como **[DECIDIDO]** fue acordado explícitamente. Lo marcado como **[SUGERIDO]** es una propuesta técnica no discutida en detalle, que puedes ajustar. Lo marcado como **[PENDIENTE]** está abierto.
> **Idioma de la UI y de los mensajes al usuario:** español.

---

## 1. Cómo usar este documento

1. Lee primero las secciones 2 y 3 (contexto y glosario) para entender el producto.
2. Implementa **solo** lo descrito en la sección 4 (MVP). Todo lo de la sección 9 (TOBE) está **fuera de alcance** por ahora.
3. Respeta las reglas de negocio de la sección 5 tal cual; no las reinterpretes.
4. Si algo no está definido, no lo inventes: usa la opción más simple y déjalo anotado como supuesto.
5. Prioridad general: **simplicidad**. Es un MVP; evita sobreingeniería.

---

## 2. Contexto del producto

### 2.1 Idea
Aplicación web donde **dos usuarios de Letterboxd** descubren qué películas tienen **en común en sus watchlists**, para decidir qué ver juntos (amigos o parejas).

### 2.2 Problema que resuelve
Dos personas quieren elegir una película y cada una tiene su propia watchlist en Letterboxd. Comparar ambas listas a mano es lento. La app lo hace automáticamente y presenta el resultado de forma visual.

### 2.3 Usuarios objetivo
Parejas y amigos que usan Letterboxd y quieren elegir una película para ver en común.

### 2.4 Principios del producto
- **Sin cuentas propias** en el MVP: no hay registro, login ni autenticación.
- **Experiencia rápida:** el usuario escribe dos usernames y obtiene el resultado.
- **No reemplaza a Letterboxd:** la app ayuda a decidir; la ficha detallada de la película vive en Letterboxd.
- **Mobile-first y siempre responsive.**

### 2.5 Naturaleza del proyecto
Es un estudio/ejercicio de cómo construir una aplicación. Este documento solo contiene instrucciones y requerimientos para el desarrollo.

---

## 3. Glosario

| Término | Significado |
|---|---|
| **Watchlist** | Lista pública de películas que un usuario de Letterboxd quiere ver. |
| **Match** | Resultado de comparar las watchlists de dos usuarios: las películas presentes en ambas. |
| **Snapshot** | Copia estática del match guardada en el momento de crearlo. No se actualiza después. |
| **Match ID** | UUID v4 que identifica un match y forma parte de su URL compartible. |
| **Favorito** | Perfil individual de Letterboxd guardado localmente en el navegador para reutilizarlo. |
| **MVP** | Primera versión mínima funcional (sección 4). |
| **TOBE** | Evolución futura, fuera del MVP (sección 9). |

---

## 4. Funcionalidades del MVP

### F1. Pantalla inicial: ingreso de dos usuarios
- Dos campos para ingresar usernames de Letterboxd ("Usuario 1" y "Usuario 2").
- Cada campo permite marcar ese perfil como **favorito** (icono de estrella).
- Botón principal: **"Buscar películas en común"**.
- Debajo, lista de **usuarios favoritos** guardados (ver F6).
- Al ingresar un usuario, se muestra para confirmar identidad: **username, nombre visible y avatar**. Si no se puede obtener nombre visible o avatar, usar el username y una imagen genérica.

### F2. Obtención de watchlists (scraping a Letterboxd)
- La app obtiene las watchlists de ambos usuarios mediante **scraping a la URL pública del perfil de Letterboxd**, de la forma **más simple posible**.
- Solo se procesan **watchlists públicas**. No se piden credenciales ni se accede a listas privadas.
- Por cada película se necesita como mínimo: **título, año, portada (póster), rating general de Letterboxd y URL de la película en Letterboxd**.
- **Diseño obligatorio:** toda la lógica de obtención de datos de Letterboxd debe estar **aislada en un módulo propio** (por ejemplo `lib/letterboxd`), con una interfaz estable, para poder reemplazar la fuente de datos en el futuro (ej. API oficial) sin tocar el resto de la app.

### F3. Cálculo del match
- Se calcula la **intersección** de ambas watchlists: películas presentes en las dos.
- Detalle de reglas en la sección 5.

### F4. Resultado: carrusel de cards
- El resultado se muestra como un **carrusel horizontal con scroll** (no es dinámica tipo Tinder ni votación).
- Cada card muestra: **portada, título, año, rating general de Letterboxd**.
- Al hacer clic en una card se **abre directamente el enlace de esa película en Letterboxd**. El match permanece abierto en la app.
- La página de resultados muestra también: **usernames de ambos usuarios** y **cantidad de películas coincidentes**.
- Botón para **copiar el enlace** del match.

### F5. Enlace compartible (snapshot con UUID)
- Si hay al menos una coincidencia, el backend genera un **UUID v4**, guarda el snapshot y devuelve la URL.
- Formato de URL: `https://www.miproyecto.com/<uuid>` (ejemplo: `https://www.miproyecto.com/71b995f9-088d-4095-b61b-abe7f21c3730`; el dominio es un placeholder).
- Cualquier persona con el enlace puede abrirlo **sin iniciar sesión**.
- No existe buscador público de matches ni de perfiles.
- El resultado es **estático**: al abrir el enlace se muestra el snapshot guardado, **sin volver a consultar Letterboxd**.

### F6. Favoritos de usuarios (en el navegador)
- El usuario puede **agregar y quitar** perfiles de Letterboxd como favoritos desde la interfaz.
- Los favoritos son **perfiles individuales**, no parejas guardadas; se pueden combinar libremente.
- Desde la lista de favoritos se pueden **seleccionar dos perfiles** para generar un match rápido, sin volver a escribir el username.
- Almacenamiento: **`localStorage`** del navegador. No hay base de datos ni sincronización entre dispositivos.
- Se guardan el username y datos básicos del perfil (nombre visible, avatar) cuando se puedan obtener de forma fiable.

### F7. Manejo de errores y estados vacíos
- Ver sección 6.

### F8. Diseño mobile-first y responsive
- Diseñar **primero para móvil**, luego adaptar a tablet y escritorio. Debe ser responsive en todos los tamaños.
- Móvil: scroll horizontal táctil del carrusel.
- Escritorio: scroll horizontal con mouse/trackpad y, si hace falta, controles visuales (flechas).
- Las cards se adaptan al ancho disponible sin perder legibilidad de portada, título, año y rating.

---

## 5. Reglas de negocio [DECIDIDO]

1. **Criterio de coincidencia:** una película es match válido si está en la watchlist de **ambos** usuarios. No se consultan ratings personales ni historial de visionado para el matching.
2. **Rating mostrado:** solo el **rating general (promedio) de Letterboxd**. No se muestran ratings individuales de los usuarios.
3. **Orden por defecto:** **mayor rating de Letterboxd primero** (descendente). No hay ordenamiento configurable en el MVP.
4. **Snapshot estático:** el match no se recalcula ni actualiza. Para obtener coincidencias nuevas hay que generar otro match.
5. **Duración:** los matches guardados son **permanentes** (sin expiración automática).
6. **Generación de URL:** el UUID y la URL se crean **solo si hay al menos una coincidencia**. Con cero coincidencias no se guarda nada ni se genera URL.
7. **UUID generado en el backend** (no en el frontend), por ejemplo con `crypto.randomUUID()`.
8. **Sin autenticación:** el UUID es un identificador difícil de adivinar, **no** un mecanismo de seguridad. Por eso el snapshot **no debe guardar información privada o innecesaria**.
9. **Sin match parcial:** si la watchlist de alguno de los dos usuarios no se puede obtener, **no se genera un match incompleto**.
10. **Sin credenciales:** nunca solicitar contraseñas ni acceso privado de Letterboxd.

---

## 6. Manejo de errores y estados vacíos

| Situación | Comportamiento |
|---|---|
| Username no existe | Mensaje de error claro indicando qué perfil falló. |
| Watchlist privada o no accesible | Mensaje de error claro indicando qué perfil no se pudo consultar y, si se puede determinar, por qué. No se genera match. |
| Falla la extracción de datos / límite de acceso | Mismo tratamiento: mensaje claro, sin match parcial. |
| **Sin películas en común** | Mostrar exactamente: **"No encontramos películas en común entre estos usuarios."** No se muestra carrusel, **no se genera URL**, no se guarda snapshot. Ofrecer acción para **volver a buscar** con otros usuarios. |
| UUID inexistente al abrir una URL | Mostrar página de "match no encontrado" con acceso a la pantalla inicial **[SUGERIDO]**. |

---

## 7. Stack técnico y arquitectura

### 7.1 Stack [DECIDIDO]
- **Frontend + Backend:** Next.js (App Router) con **JavaScript puro, sin TypeScript**.
- **Backend:** Next.js **Route Handlers** (no crear un backend separado).
- **Base de datos:** **Supabase PostgreSQL** (plan Free), usando el cliente oficial de Supabase para JavaScript y consultas simples.
- **Hosting:** **Vercel** (plan Hobby para el MVP).
- **Favoritos:** `localStorage`.

### 7.2 Qué NO usar en el MVP [DECIDIDO]
Prisma, servidor Express, Redis, microservicios, API independiente, autenticación, sistema de analytics complejo.

### 7.3 Diagrama lógico
```
Navegador (Next.js · React · JS · mobile-first)
   │   └── localStorage → favoritos
   ▼
Next.js Route Handlers (API + lógica de matching)
   │   └── módulo aislado: scraping a Letterboxd
   ▼
Supabase PostgreSQL (snapshots de matches por UUID)
```

### 7.4 Endpoints propuestos [DECIDIDO como punto de partida]

| Endpoint | Función |
|---|---|
| `POST /api/matches` | Recibe dos usernames, obtiene watchlists, calcula el match y, si hay coincidencias, guarda el snapshot y devuelve el UUID/URL. |
| `GET /api/matches/[id]` | Devuelve el snapshot guardado por UUID. |
| `GET /api/letterboxd/[username]` | Devuelve información pública del perfil (username, nombre visible, avatar) para confirmar identidad. |

### 7.5 Rutas de la aplicación [SUGERIDO]
- `/` → pantalla inicial (ingreso de usuarios + favoritos).
- `/[uuid]` → página de resultado del match (carrusel).

### 7.6 Modelo de datos mínimo [SUGERIDO]
Una tabla `matches` (nombre orientativo):

| Campo | Tipo | Nota |
|---|---|---|
| `id` | uuid (PK) | UUID v4 generado en el backend. |
| `username_a` | text | Primer usuario. |
| `username_b` | text | Segundo usuario. |
| `movies` | jsonb | Lista ordenada de películas coincidentes (título, año, póster, rating, URL de Letterboxd). |
| `movie_count` | integer | Cantidad de coincidencias. |
| `created_at` | timestamptz | Fecha de creación. |

**Razón:** guardar los datos de forma que luego se puedan obtener métricas (matches por período, promedio de coincidencias, películas más frecuentes) sin reconstruir datos. No hace falta implementar analítica ahora.

### 7.7 Consideraciones de los planes gratuitos
- Supabase Free: ~500 MB de base de datos y ~5 GB de transferencia; los proyectos pueden **pausarse tras una semana de inactividad**. Tenerlo en cuenta durante el MVP.
- Vercel Hobby: orientado a proyectos personales/no comerciales. Si el proyecto pasa a ser comercial, revisar el plan de hosting.

---

## 8. Fuera del alcance del MVP

- Registro, login o cuentas propias.
- Historial de búsquedas.
- Sincronización de favoritos entre dispositivos.
- Importación de watchlists por CSV (descartada por ahora).
- Ordenamiento o filtros configurables.
- Dinámica tipo Tinder / votación.
- Ficha de película propia dentro de la app.
- Resultados dinámicos que se recalculan.
- Recomendaciones con IA.
- Analítica implementada (solo se prepara el almacenamiento para poder hacerla).
- Expiración o eliminación de matches.

---

## 9. Evolución futura (TOBE)

1. **Integración oficial con Letterboxd** (API o mecanismo de autorización) en lugar del scraping. Por eso el módulo de datos debe estar aislado.
2. **Ficha de película propia** dentro de la app, con UI personalizada usando datos de Letterboxd, reemplazando el enlace directo.
3. **Matching inteligente con IA:** recomendar películas que probablemente guste a ambos según historial, ratings y géneros, aunque no estén en ambas watchlists (también útil cuando no hay coincidencias).
4. **Ordenamiento configurable** de resultados: por año, popularidad, fecha de incorporación o recomendaciones por IA.
5. **Historial de búsquedas** consultable (probablemente asociado a cuentas).
6. **Cuentas propias** y sincronización de favoritos entre dispositivos.
7. **Analítica agregada:** cantidad de matches, promedio de coincidencias, ratings promedio, películas más frecuentes, matches por día/semana/mes.

---

## 10. Orden de desarrollo sugerido [SUGERIDO]

1. Crear el proyecto Next.js (App Router, JavaScript) y configurar el despliegue en Vercel.
2. Crear el proyecto Supabase y la tabla `matches`.
3. Implementar el módulo aislado de obtención de datos de Letterboxd (perfil + watchlist) con una interfaz estable.
4. Implementar la lógica de matching (intersección + orden por rating descendente).
5. Implementar `POST /api/matches` y `GET /api/matches/[id]`.
6. Construir la pantalla inicial mobile-first (ingreso de usuarios, confirmación de perfil).
7. Construir la página de resultado con el carrusel de cards y el botón de copiar enlace.
8. Implementar favoritos con `localStorage`.
9. Implementar manejo de errores y el estado vacío.
10. Revisar responsive en móvil, tablet y escritorio, y probar el flujo completo.

---

## 11. Checklist de aceptación del MVP

> Última revisión: **2026-12-09** (pasos 1 a 7 hechos). Detalle del avance en [STATUS.md](STATUS.md).

- [x] Ingreso de dos usernames de Letterboxd sin necesidad de cuenta propia.
- [x] Se muestra username, nombre visible y avatar para confirmar cada perfil.
- [ ] Solo funciona con watchlists públicas; los errores muestran un mensaje claro y no generan match parcial. — *Parcial: mensajes claros por perfil y sin match parcial ya funcionan; falta el pulido del paso 9 y probar una watchlist privada real.*
- [x] El match muestra solo películas presentes en ambas watchlists.
- [x] Carrusel horizontal con portada, título, año y rating general, ordenado por rating descendente.
- [x] Clic en una card abre el enlace de la película en Letterboxd.
- [x] Con coincidencias: se guarda el snapshot, se genera UUID v4 en el backend y se entrega una URL copiable.
- [ ] Sin coincidencias: se muestra "No encontramos películas en común entre estos usuarios.", sin URL ni snapshot, con opción de volver a buscar. — *Parcial: el texto exacto se muestra y no se guarda nada; falta la acción "volver a buscar" (paso 9) y probarlo con dos usuarios reales sin coincidencias.*
- [x] La URL abre el snapshot guardado sin login y sin reconsultar Letterboxd. — *Verificado en local; en producción, cuando se suba el paso 7.*
- [ ] Favoritos individuales en `localStorage`: agregar, quitar y usar para un nuevo match. — *Pendiente: paso 8.*
- [ ] Diseño mobile-first y responsive en todos los tamaños. — *Parcial: revisado en móvil (390 px) y escritorio (1440 px); falta la revisión completa del paso 10 (tablet incluida).*
- [x] Stack: Next.js (JavaScript, sin TypeScript) + Route Handlers + Supabase + Vercel.

---

## 12. Pendientes y supuestos abiertos

- **[PENDIENTE]** Dominio real del proyecto (se usó `miproyecto.com` como ejemplo).
- **[PENDIENTE]** Nombre definitivo del producto.
- **[PENDIENTE]** Estrategia técnica concreta del scraping (qué parsear y cómo manejar watchlists paginadas, rate limits y cambios en el HTML de Letterboxd). Mantener lo más simple posible y dentro del módulo aislado.
- **[PENDIENTE]** Diseño visual definitivo. El mockup mostrado en la conversación era conceptual: dos campos de usuario con estrella de favorito, botón "Buscar películas en común" y lista de favoritos debajo.
- **Supuesto:** el nombre de la tabla, los campos del modelo de datos y las rutas son orientativos y pueden ajustarse si se respetan las reglas de las secciones 4 a 6.
