import { handleApiError } from "@/lib/api/errors";
import { getProfile } from "@/lib/letterboxd";

// GET /api/letterboxd/[username]
// Perfil público (username, nombre visible, avatar) para confirmar identidad en la pantalla inicial.
// 200 { profile } · Error: { error: { code, message, username? } }

export async function GET(request, { params }) {
  const { username } = await params;

  try {
    const profile = await getProfile(username);
    return Response.json({ profile });
  } catch (error) {
    return handleApiError(error);
  }
}
