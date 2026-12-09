// Lógica de matching: funciones puras, sin red ni base de datos.
// Trabaja con películas que tengan `id` (identificador estable de la película) y, para ordenar,
// `rating` (número o null) y `title`.
//
// Flujo esperado: watchlists de ambos usuarios -> intersectFilms -> completar rating/póster -> sortByRating

/**
 * Películas presentes en ambas listas (comparadas por `id`), sin duplicados.
 * Conserva los datos y el orden de la primera lista.
 */
export function intersectFilms(filmsA, filmsB) {
  const idsB = new Set(filmsB.map((film) => film.id));
  const seen = new Set();
  return filmsA.filter((film) => {
    if (!idsB.has(film.id) || seen.has(film.id)) return false;
    seen.add(film.id);
    return true;
  });
}

/**
 * Nueva lista ordenada por rating general descendente.
 * Las películas sin rating van al final; los empates se ordenan por título.
 */
export function sortByRating(films) {
  return [...films].sort((a, b) => {
    const ratingA = a.rating ?? -Infinity;
    const ratingB = b.rating ?? -Infinity;
    if (ratingA !== ratingB) return ratingB - ratingA;
    return a.title.localeCompare(b.title, "es");
  });
}
