export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Letterboxd Match</h1>
      <p className="text-base text-zinc-600 sm:text-lg dark:text-zinc-400">
        Descubre qué películas tienen en común dos watchlists de Letterboxd.
      </p>
    </main>
  );
}
