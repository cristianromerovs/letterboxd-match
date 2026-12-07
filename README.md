# Letterboxd Match

Descubre qué películas tienen en común las watchlists de dos usuarios de Letterboxd.

Requerimientos y alcance del MVP: [docs/Instrucciones-proyecto-Letterboxd-Match.md](docs/Instrucciones-proyecto-Letterboxd-Match.md).

## Stack

Next.js 16 (App Router, JavaScript) · Tailwind CSS v4 · Supabase · Vercel

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # completar los valores
npm run dev                  # http://localhost:3000
```

## Scripts

| Script                 | Descripción                     |
| ---------------------- | ------------------------------- |
| `npm run dev`          | Servidor de desarrollo          |
| `npm run build`        | Build de producción             |
| `npm run start`        | Servir el build de producción   |
| `npm run lint`         | ESLint                          |
| `npm run format`       | Formatear con Prettier          |
| `npm run format:check` | Verificar formato sin modificar |
