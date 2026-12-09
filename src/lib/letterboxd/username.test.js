import assert from "node:assert/strict";
import { test } from "node:test";
import { parseUsername } from "./username.js";

test("parseUsername: acepta username, @ y mayúsculas", () => {
  assert.equal(parseUsername("cromerovs"), "cromerovs");
  assert.equal(parseUsername("  @CromeroVS "), "cromerovs");
  assert.equal(parseUsername("oh_calamity"), "oh_calamity");
});

test("parseUsername: acepta la URL del perfil o de la watchlist", () => {
  assert.equal(parseUsername("https://letterboxd.com/cromerovs/"), "cromerovs");
  assert.equal(parseUsername("https://www.letterboxd.com/Oh_Calamity"), "oh_calamity");
  assert.equal(parseUsername("letterboxd.com/cromerovs/watchlist/"), "cromerovs");
  assert.equal(parseUsername("http://letterboxd.com/cromerovs?ref=x"), "cromerovs");
});

test("parseUsername: rechaza valores inválidos", () => {
  for (const value of ["", "   ", "@", "nombre raro", "a/b", "https://otro.com/cromerovs", null]) {
    assert.equal(parseUsername(value), null, `debería rechazar ${JSON.stringify(value)}`);
  }
});
