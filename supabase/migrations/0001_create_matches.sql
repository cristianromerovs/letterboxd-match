-- 0001: tabla de snapshots de matches.
-- Ejecutar en Supabase > SQL Editor.

create table public.matches (
  -- UUID v4 generado en el backend (crypto.randomUUID()), por eso no tiene default.
  id uuid primary key,
  username_a text not null,
  username_b text not null,
  -- Lista ordenada de películas coincidentes: título, año, póster, rating y URL de Letterboxd.
  movies jsonb not null check (jsonb_typeof(movies) = 'array'),
  -- Solo se guardan matches con al menos una coincidencia (regla de negocio 6).
  movie_count integer not null check (movie_count > 0),
  created_at timestamptz not null default now()
);

-- RLS activado y sin políticas: la tabla no es accesible con la key pública.
-- Solo el backend, con la secret key, puede leer y escribir.
alter table public.matches enable row level security;
