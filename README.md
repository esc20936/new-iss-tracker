# ISS Tracker

A modern, real-time tracker for the International Space Station, built with
**Next.js (App Router)** and the **cobe** WebGL globe — a rebuild of the original
Three.js + Vite project with server-side data fetching (RSC + route handlers),
orbital path prediction, and a polished, responsive UI.

## Features

- **Interactive globe** — an Apple-style dotted globe (cobe) with drag-to-orbit,
  an optional follow mode that keeps the ISS centered, and a switchable ISS
  marker (🛰️ / 🚀 / dot).
- **Live telemetry** — latitude, longitude, altitude, velocity, visibility, and
  the country/region the ISS is currently over (reverse geocoded).
- **Orbital path prediction** — SGP4 propagation (`satellite.js`) of the live
  TLE draws the past/future ground track as glowing arcs on the globe.
- **Interactive ground stations** — clickable labels (projected with cobe's own
  math so they track the globe) showing coordinates, distance to the ISS, and
  in-range status.
- **2D map** — an equirectangular map overlay with a real day/night terminator
  (NOAA subsolar model) and the live ground track.
- **Modern UX** — loading screen, glassmorphism HUD, control panel, hide-UI
  immersive mode, and a responsive mobile bottom-sheet.
- **Server-side data** — wheretheiss.at, Celestrak (TLE), and Nominatim are
  proxied through Next.js Route Handlers (edge-cached) to fix mixed-content,
  CORS, and rate-limit issues. `/api/iss` falls back to TLE propagation so it
  never hard-fails.

## Stack

Next.js 16 · React 19 · TypeScript · cobe · satellite.js · zustand ·
Tailwind CSS v4 · framer-motion · lucide-react · zod.

## Getting started

    pnpm install
    pnpm dev      # http://localhost:3000
    pnpm build    # production build
    pnpm start    # serve the production build

## Architecture

    app/
      layout.tsx          # RSC: fonts, SEO metadata, viewport/theme
      page.tsx            # RSC shell (SEO copy) + client globe island
      api/iss|tle|geo     # Route Handlers proxying upstream APIs (edge, cached)
    components/
      DataController       # headless: polls APIs -> store
      scene/              # cobe globe + client wrapper
      ui/                 # HUD, controls, loading, 2D map, mobile drawer
    lib/                  # sun model, coords, orbit (SGP4), API clients, types
    hooks/                # polling + clock hooks
    store/                # zustand stores (shared across DOM + globe)
    public/assets/        # earthDay + starfield textures

## Deployment

Optimized for Vercel. Route handlers run on the edge and cache upstream
responses, so many visitors result in roughly one upstream request per second.

## Credits

Base Earth/starfield textures from the original UVG-ISS project.
