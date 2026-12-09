import "server-only";
import { LETTERBOXD_ORIGIN, parseFilmPage, parseWatchlistPage } from "./parse.js";

// Interfaz pública del módulo de Letterboxd. El resto de la app solo usa estas funciones
// y nunca conoce URLs, HTML ni selectores de Letterboxd.
//
//   getProfile(username)   -> { username, displayName, avatarUrl }
//   getWatchlist(username) -> { profile, films: [{ id, title, year, url }] }
//   getFilmDetails(films)  -> [{ id, title, year, url, posterUrl, rating }]
//
// Los errores se lanzan como LetterboxdError, con un `code` estable y un mensaje en español.

const USER_AGENT = "LetterboxdMatch/0.1 (proyecto personal; solo watchlists publicas)";
const REQUEST_TIMEOUT_MS = 10_000;
const CONCURRENCY = 5;

export const ERROR_CODES = {
  INVALID_USERNAME: "INVALID_USERNAME",
  USER_NOT_FOUND: "USER_NOT_FOUND",
  WATCHLIST_UNAVAILABLE: "WATCHLIST_UNAVAILABLE",
  BLOCKED: "BLOCKED",
  FETCH_FAILED: "FETCH_FAILED",
};

export class LetterboxdError extends Error {
  constructor(code, message, { username = null, cause } = {}) {
    super(message, { cause });
    this.name = "LetterboxdError";
    this.code = code;
    this.username = username;
  }
}

/**
 * Normaliza lo que escribe el usuario: quita espacios y un "@" inicial, y pasa a minúsculas.
 * Lanza INVALID_USERNAME si no parece un username de Letterboxd (letras, números y guion bajo).
 */
export function normalizeUsername(input) {
  const username = String(input ?? "")
    .trim()
    .replace(/^@/, "")
    .toLowerCase();
  if (!/^[a-z0-9_]{1,30}$/.test(username)) {
    throw new LetterboxdError(
      ERROR_CODES.INVALID_USERNAME,
      `"${String(input ?? "").trim()}" no es un nombre de usuario válido de Letterboxd.`,
      { username: String(input ?? "").trim() },
    );
  }
  return username;
}

/** Perfil público para confirmar identidad. Usa solo la primera página de la watchlist. */
export async function getProfile(input) {
  const username = normalizeUsername(input);
  const firstPage = await fetchWatchlistPage(username, 1);
  return firstPage.profile;
}

/** Perfil + watchlist completa (todas las páginas). Si falla cualquier página, falla todo. */
export async function getWatchlist(input) {
  const username = normalizeUsername(input);
  const firstPage = await fetchWatchlistPage(username, 1);

  const remaining = Array.from({ length: firstPage.totalPages - 1 }, (_, i) => i + 2);
  const otherPages = await mapWithConcurrency(remaining, CONCURRENCY, (page) =>
    fetchWatchlistPage(username, page),
  );

  const films = [firstPage, ...otherPages].flatMap((page) => page.films);
  // Una película podría repetirse si la lista cambia mientras se pagina.
  const unique = [...new Map(films.map((film) => [film.id, film])).values()];

  return { profile: firstPage.profile, films: unique };
}

/**
 * Completa póster y rating general de las películas indicadas (las que devuelve getWatchlist).
 * Pensado para llamarse solo con las coincidencias. Si falla alguna película, falla todo,
 * para no guardar un snapshot incompleto. `rating` es null si la película aún no tiene rating.
 */
export async function getFilmDetails(films) {
  return mapWithConcurrency(films, CONCURRENCY, async (film) => {
    const html = await fetchHtml(`/film/${encodeURIComponent(film.id)}/`);
    const details = html && parseFilmPage(html);
    if (!details) {
      throw new LetterboxdError(
        ERROR_CODES.FETCH_FAILED,
        `No pudimos obtener los datos de la película "${film.title}" en Letterboxd.`,
      );
    }
    return { ...film, ...details };
  });
}

// --- Internos -------------------------------------------------------------------------------

async function fetchWatchlistPage(username, page) {
  const path = page === 1 ? `/${username}/watchlist/` : `/${username}/watchlist/page/${page}/`;

  let html;
  try {
    html = await fetchHtml(path);
  } catch (error) {
    error.username = username;
    error.message = `${error.message} (usuario "${username}")`;
    throw error;
  }

  if (html === null) {
    throw new LetterboxdError(
      ERROR_CODES.USER_NOT_FOUND,
      `No encontramos el usuario "${username}" en Letterboxd.`,
      { username },
    );
  }

  const parsed = parseWatchlistPage(html);
  if (!parsed) {
    throw new LetterboxdError(
      ERROR_CODES.WATCHLIST_UNAVAILABLE,
      `No pudimos leer la watchlist de "${username}". Puede que sea privada o no esté disponible.`,
      { username },
    );
  }

  return {
    ...parsed,
    profile: { ...parsed.profile, username: parsed.profile.username || username },
  };
}

/** Descarga una página de Letterboxd. Devuelve null si es 404; lanza LetterboxdError si falla. */
async function fetchHtml(path) {
  let response;
  try {
    response = await fetch(new URL(path, LETTERBOXD_ORIGIN), {
      headers: { "User-Agent": USER_AGENT, "Accept-Language": "en" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (cause) {
    const timedOut = cause?.name === "TimeoutError";
    throw new LetterboxdError(
      ERROR_CODES.FETCH_FAILED,
      timedOut
        ? "Letterboxd tardó demasiado en responder."
        : "No pudimos conectarnos con Letterboxd.",
      { cause },
    );
  }

  if (response.status === 404) return null;

  // 403 (desafío de Cloudflare) y 429 (demasiadas peticiones): Letterboxd nos está limitando.
  if (response.status === 403 || response.status === 429) {
    throw new LetterboxdError(
      ERROR_CODES.BLOCKED,
      "Letterboxd está limitando el acceso en este momento. Intenta de nuevo en unos minutos.",
    );
  }

  if (!response.ok) {
    throw new LetterboxdError(
      ERROR_CODES.FETCH_FAILED,
      `Letterboxd respondió con un error (HTTP ${response.status}).`,
    );
  }

  return response.text();
}

/**
 * Como Promise.all(items.map(fn)), pero con un máximo de `limit` tareas simultáneas.
 * Si una tarea falla, no se inician más (evita seguir pidiendo páginas a Letterboxd).
 */
async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  let failed = false;
  async function worker() {
    while (!failed && next < items.length) {
      const index = next++;
      try {
        results[index] = await fn(items[index], index);
      } catch (error) {
        failed = true;
        throw error;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
