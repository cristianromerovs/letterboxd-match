// Fondo fijo de "sala de cine": luces difusas de color que el vidrio de los paneles deja entrever.
// En pantallas grandes las luces se acercan al centro para que queden detrás del contenido.
// Es decorativo: no recibe eventos ni lo leen los lectores de pantalla.
export default function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-32 -left-24 size-[26rem] rounded-full bg-amber-500/25 blur-[110px] sm:size-[34rem] lg:top-[8%] lg:left-[22%]" />
      <div className="absolute top-1/3 -right-32 size-[22rem] rounded-full bg-rose-600/20 blur-[110px] sm:size-[30rem] lg:top-[38%] lg:right-[20%]" />
      <div className="absolute -bottom-40 left-1/4 size-[24rem] rounded-full bg-indigo-600/20 blur-[120px] sm:size-[32rem] lg:bottom-[-6rem] lg:left-[38%]" />
      {/* Viñeta: oscurece los bordes como en una sala. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgb(0_0_0/0.65)_100%)]" />
    </div>
  );
}
