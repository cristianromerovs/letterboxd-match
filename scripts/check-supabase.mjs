// Verifica la conexión con Supabase y que exista la tabla `matches`.
// Uso: npm run db:check  (lee las variables desde .env; nunca imprime sus valores)
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;

if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) {
  console.error("✗ Faltan SUPABASE_URL y/o SUPABASE_SECRET_KEY en .env");
  process.exit(1);
}

// Diagnóstico de formato (solo muestra conclusiones, nunca los valores).
const warnings = [];
let parsedUrl;
try {
  parsedUrl = new URL(SUPABASE_URL);
} catch {
  warnings.push("SUPABASE_URL no es una URL válida.");
}
if (parsedUrl) {
  if (!parsedUrl.hostname.endsWith(".supabase.co")) {
    warnings.push("SUPABASE_URL no termina en .supabase.co.");
  }
  if (parsedUrl.pathname !== "/" && parsedUrl.pathname !== "") {
    warnings.push(
      'SUPABASE_URL incluye una ruta (ej. "/rest/v1"). Debe ser solo https://<id>.supabase.co',
    );
  }
}
if (SUPABASE_SECRET_KEY.startsWith("sb_publishable_")) {
  warnings.push(
    "SUPABASE_SECRET_KEY es una publishable key; se necesita la secret (sb_secret_...).",
  );
} else if (!SUPABASE_SECRET_KEY.startsWith("sb_secret_")) {
  warnings.push("SUPABASE_SECRET_KEY no empieza con sb_secret_.");
}
if (/^["'\s]|["'\s]$/.test(SUPABASE_URL) || /^["'\s]|["'\s]$/.test(SUPABASE_SECRET_KEY)) {
  warnings.push("Alguna variable tiene comillas o espacios al inicio/final.");
}
warnings.forEach((w) => console.warn(`⚠ ${w}`));

const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { count, error, status } = await supabase
  .from("matches")
  .select("id", { count: "exact" })
  .limit(1);

if (error) {
  console.error("✗ Error al consultar la tabla matches");
  console.error(`  HTTP:    ${status}`);
  console.error(`  Código:  ${error.code || "-"}`);
  console.error(`  Mensaje: ${error.message || "-"}`);
  if (error.hint) console.error(`  Pista:   ${error.hint}`);
  if (error.details) console.error(`  Detalle: ${error.details}`);
  process.exit(1);
}

console.log(`✓ Conexión OK. Tabla matches accesible (${count} registros).`);
