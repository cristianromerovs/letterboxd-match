import { errorResponse, handleApiError } from "@/lib/api/errors";
import { createMatch, MATCH_ERROR_CODES } from "@/lib/matches";

// POST /api/matches   body: { usernameA, usernameB }
// 201 { id, url, movieCount } · 200 { id: null, url: null, movieCount: 0 } (sin coincidencias)
// Error: { error: { code, message, username? } }

// Dos watchlists grandes + el detalle de cada coincidencia pueden tardar varios segundos.
export const maxDuration = 60;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return errorResponse(
      MATCH_ERROR_CODES.INVALID_REQUEST,
      "El cuerpo de la petición debe ser JSON.",
    );
  }

  try {
    const { id, movieCount } = await createMatch(body?.usernameA, body?.usernameB);
    if (!id) return Response.json({ id: null, url: null, movieCount: 0 });

    // La URL se arma con el dominio desde el que se llamó: sirve igual en local, preview y producción.
    const url = new URL(`/${id}`, request.url).href;
    return Response.json({ id, url, movieCount }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
