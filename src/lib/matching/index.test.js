import assert from "node:assert/strict";
import { test } from "node:test";
import { intersectFilms, sortByRating } from "./index.js";

const film = (id, rating = null, title = id) => ({ id, title, rating });

test("intersectFilms: solo las películas presentes en ambas listas", () => {
  const a = [film("parasite"), film("alien"), film("heat")];
  const b = [film("heat"), film("jaws"), film("parasite")];
  assert.deepEqual(
    intersectFilms(a, b).map((f) => f.id),
    ["parasite", "heat"],
  );
});

test("intersectFilms: sin coincidencias o con una lista vacía devuelve []", () => {
  assert.deepEqual(intersectFilms([film("a")], [film("b")]), []);
  assert.deepEqual(intersectFilms([], [film("b")]), []);
  assert.deepEqual(intersectFilms([film("a")], []), []);
});

test("intersectFilms: no repite películas duplicadas", () => {
  const result = intersectFilms([film("a"), film("a")], [film("a"), film("a")]);
  assert.deepEqual(
    result.map((f) => f.id),
    ["a"],
  );
});

test("sortByRating: rating descendente, sin rating al final, empates por título", () => {
  const films = [
    film("c", 3.5, "Casablanca"),
    film("n", null, "Nueva"),
    film("p", 4.51, "Parasite"),
    film("a", 3.5, "Alien"),
    film("m", null, "Mañana"),
  ];
  assert.deepEqual(
    sortByRating(films).map((f) => f.title),
    ["Parasite", "Alien", "Casablanca", "Mañana", "Nueva"],
  );
});

test("sortByRating: no modifica la lista original", () => {
  const films = [film("a", 1), film("b", 5)];
  sortByRating(films);
  assert.deepEqual(
    films.map((f) => f.id),
    ["a", "b"],
  );
});
