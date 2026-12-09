import { errorResponse, handleApiError } from "@/lib/api/errors";
import { getMatch, MATCH_ERROR_CODES } from "@/lib/matches";

// GET /api/matches/[id]
// 200 { id, usernameA, usernameB, movies, movieCount, createdAt } · 404 MATCH_NOT_FOUND

export async function GET(request, { params }) {
  const { id } = await params;

  try {
    const match = await getMatch(id);
    if (!match) {
      return errorResponse(
        MATCH_ERROR_CODES.MATCH_NOT_FOUND,
        "No encontramos este match. Puede que el enlace esté incompleto.",
      );
    }
    return Response.json(match);
  } catch (error) {
    return handleApiError(error);
  }
}
