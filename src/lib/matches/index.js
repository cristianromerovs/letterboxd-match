import "server-only";
import { getFilmDetails, getWatchlist, normalizeUsername } from "@/lib/letterboxd";
import { intersectFilms, sortByRating } from "@/lib/matching";
import { getSupabase } from "@/lib/supabase/server";

// Casos de uso de los matches: crear un snapshot y leerlo por UUID.
// Une el módulo de Letterboxd, la lógica de matching y Supabase; las rutas solo llaman a esto.

export const MATCH_ERROR_CODES = {
  INVALID_REQUEST: "INVALID_REQUEST",
  SAME_USERNAME: "SAME_USERNAME",
  MATCH_NOT_FOUND: "MATCH_NOT_FOUND",
  DATABASE_ERROR: "DATABASE_ERROR",
};

export class MatchError extends Error {
  constructor(code, message, { cause } = {}) {
    super(message, { cause });
    this.name = "MatchError";
    this.code = code;
  }
}

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Compara las watchlists de dos usuarios y, si hay coincidencias, guarda el snapshot.
 * Devuelve { id, movieCount }; sin coincidencias, { id: null, movieCount: 0 } y no guarda nada.
 * Si falla cualquiera de las dos watchlists, lanza el error (sin match parcial).
 */
export async function createMatch(inputA, inputB) {
  if (!String(inputA ?? "").trim() || !String(inputB ?? "").trim()) {
    throw new MatchError(
      MATCH_ERROR_CODES.INVALID_REQUEST,
      "Ingresa los dos usuarios de Letterboxd.",
    );
  }

  const usernameA = normalizeUsername(inputA);
  const usernameB = normalizeUsername(inputB);
  if (usernameA === usernameB) {
    throw new MatchError(MATCH_ERROR_CODES.SAME_USERNAME, "Ingresa dos usuarios distintos.");
  }

  const [watchlistA, watchlistB] = await Promise.all([
    getWatchlist(usernameA),
    getWatchlist(usernameB),
  ]);

  const common = intersectFilms(watchlistA.films, watchlistB.films);
  if (common.length === 0) return { id: null, movieCount: 0 };

  const movies = sortByRating(await getFilmDetails(common));
  const id = crypto.randomUUID();

  const { error } = await getSupabase()
    .from("matches")
    .insert({
      id,
      username_a: watchlistA.profile.username,
      username_b: watchlistB.profile.username,
      movies: movies.map(({ id, title, year, posterUrl, rating, url }) => ({
        id,
        title,
        year,
        posterUrl,
        rating,
        url,
      })),
      movie_count: movies.length,
    });

  if (error) {
    throw new MatchError(
      MATCH_ERROR_CODES.DATABASE_ERROR,
      "No pudimos guardar el resultado. Intenta de nuevo.",
      { cause: error },
    );
  }

  return { id, movieCount: movies.length };
}

/** Snapshot guardado por UUID, o null si no existe. Nunca consulta Letterboxd. */
export async function getMatch(id) {
  if (!UUID_V4.test(String(id))) return null;

  const { data, error } = await getSupabase()
    .from("matches")
    .select("id, username_a, username_b, movies, movie_count, created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new MatchError(
      MATCH_ERROR_CODES.DATABASE_ERROR,
      "No pudimos cargar el resultado. Intenta de nuevo.",
      { cause: error },
    );
  }
  if (!data) return null;

  return {
    id: data.id,
    usernameA: data.username_a,
    usernameB: data.username_b,
    movies: data.movies,
    movieCount: data.movie_count,
    createdAt: data.created_at,
  };
}
