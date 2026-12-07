import "server-only";
import { createClient } from "@supabase/supabase-js";

let client;

/**
 * Cliente de Supabase para uso exclusivo en el servidor (Route Handlers / Server Components).
 * Usa la secret key, que omite RLS: nunca debe llegar al navegador.
 */
export function getSupabase() {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error(
      "Faltan las variables SUPABASE_URL y/o SUPABASE_SECRET_KEY. Revisa tu archivo .env.",
    );
  }

  client = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return client;
}
