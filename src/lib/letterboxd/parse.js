// Parseo del HTML público de Letterboxd. Funciones puras (sin red) para poder probarlas con fixtures.
// Este archivo es el único que conoce selectores y estructura del HTML de Letterboxd.
import * as cheerio from "cheerio";

export const LETTERBOXD_ORIGIN = "https://letterboxd.com";

/**
 * Parsea una página de watchlist (`/<usuario>/watchlist/` o `/<usuario>/watchlist/page/N/`).
 * Además de las películas, la página incluye el encabezado del perfil (nombre visible y avatar).
 * Devuelve null si la página no tiene la estructura esperada (no es una watchlist reconocible).
 */
export function parseWatchlistPage(html) {
  const $ = cheerio.load(html);

  const header = $(".profile-header");
  if (!header.length) return null;

  const person = header.find(".profile-mini-person");
  const profile = {
    username: header.attr("data-person") || null,
    displayName: person.find("h1 a").first().text().trim() || null,
    avatarUrl: enlargeAvatar(person.find(".avatar img").first().attr("src")),
  };

  const films = $("#content [data-item-slug]")
    .map((_, el) => {
      const node = $(el);
      const { title, year } = splitTitleAndYear(node.attr("data-item-name"));
      const link = node.attr("data-item-link") || `/film/${node.attr("data-item-slug")}/`;
      return {
        id: node.attr("data-item-slug"),
        title,
        year,
        url: new URL(link, LETTERBOXD_ORIGIN).href,
      };
    })
    .get();

  // La paginación lista enlaces a algunas páginas y la actual como <span>; la última es la mayor.
  const pageNumbers = $(".paginate-pages li")
    .map((_, el) => Number.parseInt($(el).text().trim(), 10))
    .get()
    .filter(Number.isInteger);
  const totalPages = Math.max(1, ...pageNumbers);

  return { profile, films, totalPages };
}

/**
 * Parsea la página de una película (`/film/<slug>/`) usando su JSON-LD (schema.org/Movie).
 * Devuelve null si no encuentra el JSON-LD. `rating` es null si la película aún no tiene rating.
 */
export function parseFilmPage(html) {
  const $ = cheerio.load(html);
  const raw = $('script[type="application/ld+json"]').first().html();
  if (!raw) return null;

  let data;
  try {
    // Letterboxd envuelve el JSON en comentarios /* <![CDATA[ */ ... /* ]]> */
    data = JSON.parse(raw.replace(/\/\*[\s\S]*?\*\//g, ""));
  } catch {
    return null;
  }

  const rating = Number(data.aggregateRating?.ratingValue);
  return {
    posterUrl: typeof data.image === "string" ? data.image : null,
    rating: Number.isFinite(rating) ? rating : null,
  };
}

// La watchlist trae el avatar en 48 px; tanto el CDN de Letterboxd como Gravatar sirven 144 px
// cambiando el tamaño en la URL (se ve nítido en pantallas de alta densidad).
function enlargeAvatar(url) {
  if (!url) return null;
  return url.replace("-0-48-0-48-crop", "-0-144-0-144-crop").replace(/([?&]size=)48\b/, "$1144");
}

// "Parasite (2019)" -> { title: "Parasite", year: 2019 }. Sin año -> year null.
function splitTitleAndYear(name = "") {
  const match = name.trim().match(/^(.*)\s\((\d{4})\)$/);
  if (!match) return { title: name.trim(), year: null };
  return { title: match[1], year: Number(match[2]) };
}
