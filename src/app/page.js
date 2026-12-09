import MatchForm from "@/components/MatchForm";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 px-4 py-12 sm:max-w-lg sm:gap-10 sm:py-20">
      <header className="text-center">
        <p className="text-xs font-medium tracking-[0.3em] text-amber-300/80 uppercase">
          Letterboxd Match
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          ¿Qué vemos hoy?
        </h1>
        <p className="mt-3 text-base text-pretty text-zinc-400 sm:text-lg">
          Compara dos watchlists de Letterboxd y descubre las películas que ambos quieren ver.
        </p>
      </header>

      <MatchForm />
    </main>
  );
}
