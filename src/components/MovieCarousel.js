"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Carrusel horizontal con scroll nativo y scroll-snap (táctil en móvil, trackpad/rueda en escritorio).
 * En dispositivos con mouse (puntero fino) muestra flechas. Los hijos deben ser <li>.
 */
export default function MovieCarousel({ label, children }) {
  const listRef = useRef(null);
  const [edges, setEdges] = useState({ atStart: true, atEnd: false });

  function updateEdges() {
    const list = listRef.current;
    if (!list) return;
    setEdges({
      atStart: list.scrollLeft <= 4,
      atEnd: list.scrollLeft + list.clientWidth >= list.scrollWidth - 4,
    });
  }

  // Recalcula los extremos al cargar y cuando cambia el tamaño (el observer avisa al empezar).
  useEffect(() => {
    const observer = new ResizeObserver(updateEdges);
    observer.observe(listRef.current);
    return () => observer.disconnect();
  }, []);

  function scrollByPage(direction) {
    const list = listRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({
      left: direction * list.clientWidth * 0.85,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  return (
    <section aria-label={label} className="relative">
      <ul
        ref={listRef}
        onScroll={updateEdges}
        className="flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 pt-4 pb-6 sm:scroll-px-6 sm:gap-4 sm:px-6 lg:scroll-px-[max(1.5rem,calc((100vw-64rem)/2+1.5rem))] lg:px-[max(1.5rem,calc((100vw-64rem)/2+1.5rem))] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>

      <ArrowButton
        direction={-1}
        hidden={edges.atStart}
        onClick={() => scrollByPage(-1)}
        label="Ver películas anteriores"
      />
      <ArrowButton
        direction={1}
        hidden={edges.atEnd}
        onClick={() => scrollByPage(1)}
        label="Ver más películas"
      />
    </section>
  );
}

function ArrowButton({ direction, hidden, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      tabIndex={hidden ? -1 : 0}
      aria-hidden={hidden}
      className={`absolute top-[calc(50%-1.5rem)] z-10 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full glass text-zinc-100 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-amber-300 [@media(hover:hover)_and_(pointer:fine)]:flex ${
        direction < 0 ? "left-3 lg:left-6" : "right-3 lg:right-6"
      } ${hidden ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-5">
        <path
          fillRule="evenodd"
          d={
            direction < 0
              ? "M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z"
              : "M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z"
          }
          clipRule="evenodd"
        />
      </svg>
    </button>
  );
}
