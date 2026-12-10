# Phòng tranh của Ba

A React + Vite gallery of handmade crafts. Photos live in a Supabase Storage bucket. In local dev, photo captions are generated through a Vite middleware that calls MiniMax.

## Prerequisites

- [Node.js](https://nodejs.org/) 22
- npm (ships with Node)
- A [Supabase](https://supabase.com/) project with a public Storage bucket (default name: `handmade`)
- A [MiniMax](https://www.minimax.io/) API key if you want auto-generated captions

## Run locally

```bash
git clone <repo-url>
cd daddy-gallery
npm install
cp .env.example .env
```

Fill in `.env`:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_SUPABASE_BUCKET=handmade
MINIMAX_API_KEY=your_minimax_key
```

Then start the app:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The port is fixed (`5173`); if something else is using it, stop that process first.

Restart `npm run dev` after changing `.env`. Vite only picks up env vars on startup.

## Other commands

```bash
npm run build      # production build → dist/
npm run preview    # serve the production build locally
```

GitHub Pages builds with `GITHUB_PAGES=true` so the site is served from `/daddy-gallery/`. Local `npm run dev` and `npm run preview` use `/`.

## What the env vars do

| Variable | Used by | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Browser + local caption server | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Browser + local caption server | Public anon key |
| `VITE_SUPABASE_BUCKET` | Browser + local caption server | Storage bucket (default `handmade`) |
| `MINIMAX_API_KEY` | Vite `/api/describe` plugin only | Caption generation. Never prefixed with `VITE_`, so it stays on the server |

Without the Supabase vars the gallery will not load. Without `MINIMAX_API_KEY`, photos still load; new captions will fail until the key is set.

## Caption API (local)

`npm run dev` mounts `POST /api/describe` and `GET /api/describe?id=…` on the Vite server. Production uses the Supabase Edge Function `describe` instead.
