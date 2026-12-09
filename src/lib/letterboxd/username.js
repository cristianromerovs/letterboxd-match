// Lectura del username que escribe o pega el usuario. Función pura, sin red:
// se puede usar en el servidor y en el navegador (no importa nada de servidor).

const USERNAME = /^[a-z0-9_]{1,30}$/;

/**
 * Devuelve el username normalizado, o null si no es válido. Acepta:
 *   "cromerovs", "@CromeroVS", "letterboxd.com/cromerovs",
 *   "https://letterboxd.com/cromerovs/" y "https://letterboxd.com/cromerovs/watchlist/"
 */
export function parseUsername(input) {
  let value = String(input ?? "").trim();

  const url = value.match(/^(?:https?:\/\/)?(?:www\.)?letterboxd\.com\/([^/?#]+)/i);
  if (url) value = url[1];

  const username = value.replace(/^@/, "").toLowerCase();
  return USERNAME.test(username) ? username : null;
}
