# Khalid Ahmed Portfolio

A responsive React and Three.js portfolio.

## Run locally

```bash
npm install
npm run dev -- --host 0.0.0.0 --port 8443
```

Open `http://localhost:8443`.

## Build and lint

```bash
npm run lint
npm run build
npm run preview -- --host 0.0.0.0 --port 8443
```

## Environment variables

Copy `.env.example` to `.env` and set:

- `VITE_FORMSPREE_ENDPOINT`: your Formspree form endpoint.
- `VITE_CONTACT_EMAIL`: the address used by Email me and Copy email.
- `VITE_SITE_URL`: the public absolute site URL, for example `https://your-domain.example`.

## Deploy

Deploy the `dist` directory with Netlify or Vercel. Set the three `VITE_*` variables in the provider environment, then run `npm run build` from the project root.

The `public/og.png` file is generated for social previews and is served at `/og.png`.

## Preferences: theme and motion

Both are saved in `localStorage` and a one-year cookie (so they survive when storage is blocked), and applied before first paint by a small script in `index.html`.

- **Theme** (`khalid-theme`): light or dark; follows the device until the visitor chooses.
- **Motion** (`khalid-motion`): `full`, `calm` or `static`; follows the device until the visitor chooses.
  - Full: everything moves, including the 3D scene's own physics and pointer reactions.
  - Calm (default when the device asks for reduced motion): the story still moves with scroll; nothing plays by itself.
  - Off: still pictures, one per story step, in a normal reading layout. Also used automatically if WebGL cannot start.

Everything (CSS, the 3D scene, card tilt) reads one decision from `src/motion.ts`, exposed as `<html data-motion="full|calm|static">`. Visitors can change both on the start screen, and motion again in the footer. To test: use the footer control, or DevTools > Rendering > "Emulate CSS media feature prefers-reduced-motion". Add `?skip` to the URL to bypass the start screen (useful for Lighthouse).

## Adding your photo

1. Export a portrait at about 800 x 1000 px (4:5), under 300 kB, and save it as `public/khalid.jpg`.
2. In `src/data/person.ts` set `photo: "/khalid.jpg"`.

Until then, the About section shows an on-brand drawing labelled "photo coming soon". Do not use a stock or stranger's photo: visitors can tell, and it undermines the whole "this is a real person you'd want to work with" message.

## Extras

- `public/404.html` is the branded "not found" page (static hosts serve it automatically).
- `index.html` includes Person structured data (JSON-LD) filled from `src/data/person.ts` and `VITE_SITE_URL`.
- The first Tab press shows a "Skip to my work" link that bypasses the pinned 3D story.
