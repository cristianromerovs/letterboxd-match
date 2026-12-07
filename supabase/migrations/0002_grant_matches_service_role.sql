-- 0002: permisos sobre la tabla matches.
-- Ejecutar en Supabase > SQL Editor.
--
-- Los proyectos nuevos de Supabase no otorgan privilegios automáticos sobre las tablas de `public`.
-- El backend (secret key = rol service_role) solo necesita leer e insertar:
-- los snapshots son estáticos y permanentes, así que no hay update ni delete.

grant select, insert on table public.matches to service_role;

-- Defensa extra: los roles públicos no tienen ningún acceso (además de RLS sin políticas).
revoke all on table public.matches from anon, authenticated;
