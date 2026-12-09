import "server-only";
import { ERROR_CODES, LetterboxdError } from "@/lib/letterboxd";
import { MATCH_ERROR_CODES, MatchError } from "@/lib/matches";

// Formato común de errores de la API: { error: { code, message, username? } }
// `username` indica qué perfil falló, cuando se sabe.

const STATUS_BY_CODE = {
  [ERROR_CODES.INVALID_USERNAME]: 400,
  [ERROR_CODES.USER_NOT_FOUND]: 404,
  [ERROR_CODES.WATCHLIST_UNAVAILABLE]: 422,
  [ERROR_CODES.BLOCKED]: 503,
  [ERROR_CODES.FETCH_FAILED]: 502,
  [MATCH_ERROR_CODES.INVALID_REQUEST]: 400,
  [MATCH_ERROR_CODES.SAME_USERNAME]: 400,
  [MATCH_ERROR_CODES.MATCH_NOT_FOUND]: 404,
  [MATCH_ERROR_CODES.DATABASE_ERROR]: 500,
};

export function errorResponse(code, message, { username } = {}) {
  return Response.json(
    { error: { code, message, ...(username ? { username } : {}) } },
    { status: STATUS_BY_CODE[code] ?? 500 },
  );
}

/** Convierte los errores conocidos en respuesta JSON. Los desconocidos se relanzan (500 de Next). */
export function handleApiError(error) {
  if (error instanceof LetterboxdError || error instanceof MatchError) {
    if (error.cause) console.error(error);
    return errorResponse(error.code, error.message, { username: error.username });
  }
  throw error;
}
