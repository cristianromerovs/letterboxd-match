"use client";

import { useEffect, useState } from "react";
import { parseUsername } from "@/lib/letterboxd/username";

const LOOKUP_DELAY_MS = 600;

// Perfiles ya consultados en esta visita: evita repetir peticiones al borrar y reescribir.
const profileCache = new Map();

/**
 * Campo de usuario de Letterboxd. Acepta username, @usuario o la URL del perfil.
 * Mientras se escribe (con debounce) busca el perfil para confirmar identidad.
 * `error` es un error del envío del formulario para este usuario; tiene prioridad.
 */
export default function UserField({ id, label, value, onChange, error, disabled }) {
  const username = parseUsername(value);
  const [lookup, setLookup] = useState(null); // { username, profile } | { username, message }

  useEffect(() => {
    if (!username || profileCache.has(username)) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/letterboxd/${username}`, { signal: controller.signal });
        const data = await response.json();
        if (response.ok) {
          profileCache.set(username, { username, profile: data.profile });
          setLookup({ username, profile: data.profile });
        } else {
          setLookup({
            username,
            message: data.error?.message ?? "No pudimos verificar este usuario.",
          });
        }
      } catch (cause) {
        if (cause.name === "AbortError") return;
        setLookup({ username, message: "No pudimos verificar este usuario. Revisa tu conexión." });
      }
    }, LOOKUP_DELAY_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [username]);

  // El estado visible se deriva de lo escrito: así nunca se muestra un perfil de un texto anterior.
  const result = profileCache.get(username) ?? (lookup?.username === username ? lookup : null);
  let status;
  if (error) status = { kind: "error", message: error };
  else if (!value.trim()) status = { kind: "idle" };
  else if (!username)
    status = { kind: "error", message: "Escribe un username o pega el enlace del perfil." };
  else if (!result) status = { kind: "loading" };
  else if (result.profile) status = { kind: "found", profile: result.profile };
  else status = { kind: "error", message: result.message };

  const statusId = `${id}-status`;

  return (
    <div className="rounded-2xl glass-inset p-3 transition-colors focus-within:border-amber-300/40 has-[[aria-invalid=true]]:border-rose-400/40 sm:p-4">
      <label htmlFor={id} className="block text-xs font-medium tracking-wide text-zinc-400">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder="username o enlace del perfil"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-invalid={status.kind === "error"}
        aria-describedby={statusId}
        className="mt-1 w-full bg-transparent text-lg text-zinc-50 outline-none placeholder:text-zinc-600 disabled:opacity-60"
      />

      <div id={statusId} aria-live="polite" className="empty:hidden">
        {status.kind === "loading" && <ProfileSkeleton />}
        {status.kind === "found" && <ProfilePreview profile={status.profile} />}
        {status.kind === "error" && <p className="mt-3 text-sm text-rose-300">{status.message}</p>}
      </div>
    </div>
  );
}

function ProfilePreview({ profile }) {
  return (
    <div className="mt-3 flex items-center gap-3 border-t border-white/10 pt-3">
      <ProfileAvatar src={profile.avatarUrl} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-zinc-50">
          {profile.displayName ?? profile.username}
        </p>
        <p className="truncate text-sm text-zinc-400">@{profile.username}</p>
      </div>
      <CheckIcon />
    </div>
  );
}

function ProfileAvatar({ src }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-zinc-400">
        <PersonIcon />
      </span>
    );
  }
  return (
    // Avatar ya redimensionado por el CDN de Letterboxd/Gravatar: no necesita next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={40}
      height={40}
      onError={() => setFailed(true)}
      className="size-10 shrink-0 rounded-full object-cover ring-1 ring-white/15"
    />
  );
}

function ProfileSkeleton() {
  return (
    <div className="mt-3 flex items-center gap-3 border-t border-white/10 pt-3" role="status">
      <span className="size-10 shrink-0 animate-pulse rounded-full bg-white/10" />
      <span className="flex-1 space-y-2">
        <span className="block h-3 w-1/2 animate-pulse rounded bg-white/10" />
        <span className="block h-3 w-1/3 animate-pulse rounded bg-white/10" />
      </span>
      <span className="sr-only">Buscando perfil…</span>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="size-5 shrink-0 text-amber-300">
      <title>Perfil encontrado</title>
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-5">
      <path d="M10 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 1 1 14 0H3Z" />
    </svg>
  );
}
