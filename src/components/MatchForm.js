"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import UserField from "@/components/UserField";
import { parseUsername } from "@/lib/letterboxd/username";

const NO_MATCHES_MESSAGE = "No encontramos películas en común entre estos usuarios.";

/** Pantalla inicial: dos usuarios y el botón para buscar películas en común. */
export default function MatchForm() {
  const router = useRouter();
  const [values, setValues] = useState({ a: "", b: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState(null); // aviso general (sin coincidencias o error)
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = values.a.trim() !== "" && values.b.trim() !== "" && !submitting;

  function handleChange(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    setMessage(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setFieldErrors({});
    setMessage(null);

    try {
      const response = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usernameA: values.a, usernameB: values.b }),
      });
      const data = await response.json();

      if (response.ok && data.id) {
        router.push(`/${data.id}`);
        return; // se mantiene el estado "buscando" hasta que cambia la página
      }

      if (response.ok) {
        setMessage({ kind: "empty", text: NO_MATCHES_MESSAGE });
      } else {
        showError(data.error);
      }
    } catch {
      setMessage({
        kind: "error",
        text: "No pudimos conectar. Revisa tu conexión e intenta de nuevo.",
      });
    }
    setSubmitting(false);
  }

  // Si el error es de un usuario concreto, se muestra en su campo; si no, como aviso general.
  function showError(error) {
    const text = error?.message ?? "Algo salió mal. Intenta de nuevo.";
    const failed = error?.username ? parseUsername(error.username) : null;
    const field = ["a", "b"].find((key) => failed && parseUsername(values[key]) === failed);
    if (field) setFieldErrors({ [field]: text });
    else setMessage({ kind: "error", text });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-3xl glass p-4 sm:p-6">
      <div className="space-y-3">
        <UserField
          id="usuario-1"
          label="Usuario 1"
          value={values.a}
          onChange={(value) => handleChange("a", value)}
          error={fieldErrors.a}
          disabled={submitting}
        />
        <UserField
          id="usuario-2"
          label="Usuario 2"
          value={values.b}
          onChange={(value) => handleChange("b", value)}
          error={fieldErrors.b}
          disabled={submitting}
        />
      </div>

      <button
        type="submit"
        disabled={!canSubmit}
        className="mt-5 w-full rounded-full bg-gradient-to-b from-amber-300 to-amber-500 px-6 py-3.5 text-base font-semibold text-zinc-950 shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_10px_30px_-10px_rgb(245_158_11/0.6)] transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 focus-visible:outline-none active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none disabled:hover:brightness-100 disabled:active:scale-100"
      >
        {submitting ? "Buscando…" : "Buscar películas en común"}
      </button>

      <div aria-live="polite" className="empty:hidden">
        {submitting && (
          <p className="mt-3 text-center text-sm text-zinc-400">
            Revisando ambas watchlists. Puede tardar unos segundos.
          </p>
        )}
        {message && (
          <p
            className={`mt-4 rounded-2xl px-4 py-3 text-center text-sm ${
              message.kind === "empty"
                ? "glass-inset text-zinc-200"
                : "border border-rose-400/20 bg-rose-500/10 text-rose-200"
            }`}
          >
            {message.text}
          </p>
        )}
      </div>
    </form>
  );
}
