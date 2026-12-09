import { ERROR_CODES, getProfile, LetterboxdError } from "@/lib/letterboxd";

// GET /api/letterboxd/[username]
// Perfil público (username, nombre visible, avatar) para confirmar identidad en la pantalla inicial.
// Respuestas: 200 { profile } · error { error: { code, message } }

const STATUS_BY_CODE = {
  [ERROR_CODES.INVALID_USERNAME]: 400,
  [ERROR_CODES.USER_NOT_FOUND]: 404,
  [ERROR_CODES.WATCHLIST_UNAVAILABLE]: 422,
  [ERROR_CODES.BLOCKED]: 503,
  [ERROR_CODES.FETCH_FAILED]: 502,
};

export async function GET(request, { params }) {
  const { username } = await params;

  try {
    const profile = await getProfile(username);
    return Response.json({ profile });
  } catch (error) {
    if (!(error instanceof LetterboxdError)) throw error;
    return Response.json(
      { error: { code: error.code, message: error.message } },
      { status: STATUS_BY_CODE[error.code] ?? 500 },
    );
  }
}
