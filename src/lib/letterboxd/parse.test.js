// Tests del parser con páginas reales de Letterboxd guardadas en __fixtures__ (diciembre 2026).
// Si Letterboxd cambia su HTML: descargar páginas nuevas, reemplazar los fixtures y ajustar parse.js.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseFilmPage, parseWatchlistPage } from "./parse.js";

const fixture = (name) => readFileSync(new URL(`./__fixtures__/${name}`, import.meta.url), "utf8");

test("watchlist: primera página trae perfil, películas y total de páginas", () => {
  const result = parseWatchlistPage(fixture("watchlist-page-1.html"));

  assert.deepEqual(result.profile, {
    username: "dave",
    displayName: "Dave Vis",
    avatarUrl: result.profile.avatarUrl,
  });
  assert.match(result.profile.avatarUrl, /^https:\/\/.*[?&]size=144\b/); // agrandado desde 48 px
  assert.equal(result.totalPages, 22);
  assert.equal(result.films.length, 28);
  assert.deepEqual(result.films[0], {
    id: "your-mother-your-mother-your-mother",
    title: "Your Mother Your Mother Your Mother",
    year: 2026,
    url: "https://letterboxd.com/film/your-mother-your-mother-your-mother/",
  });
  for (const film of result.films) {
    assert.ok(film.id && film.title, `película incompleta: ${JSON.stringify(film)}`);
    assert.ok(film.url.startsWith("https://letterboxd.com/film/"));
  }
});

test("watchlist: última página (la actual no es un enlace) sigue dando el total", () => {
  const result = parseWatchlistPage(fixture("watchlist-last-page.html"));
  assert.equal(result.totalPages, 22);
  assert.equal(result.films.length, 10);
});

test("watchlist: HTML que no es una watchlist devuelve null", () => {
  assert.equal(parseWatchlistPage("<html><title>Just a moment...</title></html>"), null);
});

test("película con rating: póster y rating general desde el JSON-LD", () => {
  const result = parseFilmPage(fixture("film-with-rating.html"));
  assert.equal(result.rating, 4.51);
  assert.match(result.posterUrl, /^https:\/\/a\.ltrbxd\.com\/resized\/film-poster\/.+\.jpg/);
});

test("película sin rating todavía: rating null, póster presente", () => {
  const result = parseFilmPage(fixture("film-without-rating.html"));
  assert.equal(result.rating, null);
  assert.match(result.posterUrl, /^https:\/\//);
});

test("película: HTML sin JSON-LD devuelve null", () => {
  assert.equal(parseFilmPage("<html><body>nada</body></html>"), null);
});
