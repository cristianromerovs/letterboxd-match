const ratingFormat = new Intl.NumberFormat("es", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Card del carrusel: póster, título, año y rating general. Abre la película en Letterboxd. */
export default function MovieCard({ movie }) {
  const rating = movie.rating === null ? null : ratingFormat.format(movie.rating);

  return (
    <li className="w-36 shrink-0 snap-start sm:w-40 lg:w-44">
      <a
        href={movie.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
      >
        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-white/5 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.9)] ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:ring-amber-300/50 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
          {movie.posterUrl ? (
            // Póster ya redimensionado por el CDN de Letterboxd: no necesita next/image.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={movie.posterUrl}
              alt=""
              loading="lazy"
              decoding="async"
              width={600}
              height={900}
              className="size-full object-cover"
            />
          ) : (
            <span className="flex size-full items-center justify-center p-3 text-center text-sm text-zinc-400">
              {movie.title}
            </span>
          )}

          <span className="absolute top-2 right-2 rounded-full bg-black/45 px-2 py-0.5 text-xs font-semibold text-amber-300 ring-1 ring-white/15 backdrop-blur-md">
            <span aria-hidden="true">★ {rating ?? "–"}</span>
            <span className="sr-only">
              {rating ? `Rating de Letterboxd: ${rating} de 5.` : "Sin rating en Letterboxd."}
            </span>
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-sm leading-snug font-medium text-zinc-100 group-hover:text-white">
          {movie.title}
        </p>
        {movie.year && <p className="mt-0.5 text-xs text-zinc-400">{movie.year}</p>}
        <span className="sr-only">(se abre en Letterboxd)</span>
      </a>
    </li>
  );
}
