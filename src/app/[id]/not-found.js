import Link from "next/link";

// Se muestra cuando el UUID no existe (o la URL no es un UUID válido).
export default function MatchNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
      <div className="rounded-3xl glass p-6 text-center sm:p-8">
        <p className="text-xs font-medium tracking-[0.3em] text-amber-300/80 uppercase">
          Match no encontrado
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          No encontramos este resultado
        </h1>
        <p className="mt-3 text-pretty text-zinc-400">
          Puede que el enlace esté incompleto o mal copiado. Revisa que esté completo o haz una
          nueva búsqueda.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 px-6 py-3 font-semibold text-zinc-950 shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
        >
          Buscar películas en común
        </Link>
      </div>
    </main>
  );
}
