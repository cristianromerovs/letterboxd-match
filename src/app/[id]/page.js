import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CopyLinkButton from "@/components/CopyLinkButton";
import MovieCard from "@/components/MovieCard";
import MovieCarousel from "@/components/MovieCarousel";
import { getMatch } from "@/lib/matches";

// /[id]: resultado de un match. Muestra el snapshot guardado; nunca vuelve a consultar Letterboxd.
// Con Cache Components, `params` es dato de runtime: se lee dentro de <Suspense> y la página
// entrega primero un esqueleto estático.

const dateFormat = new Intl.DateTimeFormat("es", { dateStyle: "long", timeZone: "UTC" });

export default function MatchPage({ params }) {
  return (
    <main className="flex flex-1 flex-col py-8 sm:py-12">
      <Suspense fallback={<MatchSkeleton />}>
        {params.then(({ id }) => (
          <MatchResult id={id} />
        ))}
      </Suspense>
    </main>
  );
}

async function MatchResult({ id }) {
  const match = await getMatch(id);
  if (!match) notFound();

  const { usernameA, usernameB, movies, movieCount, createdAt } = match;

  return (
    <>
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <BackLink />

        <header className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-[0.3em] text-amber-300/80 uppercase">
              Letterboxd Match
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight break-words sm:text-4xl">
              @{usernameA} <span className="text-amber-300">&amp;</span> @{usernameB}
            </h1>
            <p className="mt-2 text-base text-zinc-400">
              {movieCount === 1 ? "1 película en común" : `${movieCount} películas en común`} · de
              mayor a menor rating en Letterboxd
            </p>
          </div>
          <CopyLinkButton />
        </header>
      </div>

      <div className="mt-4 sm:mt-6">
        <MovieCarousel label="Películas en común">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </MovieCarousel>
      </div>

      <p className="mx-auto w-full max-w-5xl px-4 text-sm text-pretty text-zinc-500 sm:px-6">
        Resultado guardado el {dateFormat.format(new Date(createdAt))}. No se actualiza: para ver
        cambios en las watchlists, haz una nueva búsqueda.
      </p>
    </>
  );
}

function BackLink() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1.5 rounded-full text-sm text-zinc-400 transition hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
    >
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-4">
        <path
          fillRule="evenodd"
          d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z"
          clipRule="evenodd"
        />
      </svg>
      Nueva búsqueda
    </Link>
  );
}

function MatchSkeleton() {
  return (
    <div role="status" className="mx-auto w-full max-w-5xl px-4 sm:px-6">
      <span className="sr-only">Cargando el resultado…</span>
      <div className="h-4 w-32 animate-pulse rounded bg-white/10" />
      <div className="mt-8 h-3 w-28 animate-pulse rounded bg-white/10" />
      <div className="mt-4 h-9 w-3/4 max-w-md animate-pulse rounded-lg bg-white/10" />
      <div className="mt-3 h-4 w-1/2 max-w-xs animate-pulse rounded bg-white/10" />
      <div className="mt-10 flex gap-3 overflow-hidden sm:gap-4">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="aspect-[2/3] w-36 shrink-0 animate-pulse rounded-2xl bg-white/10 sm:w-40 lg:w-44"
          />
        ))}
      </div>
    </div>
  );
}
