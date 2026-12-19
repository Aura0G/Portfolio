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

## Motion preference

The site follows the visitor's device setting (`prefers-reduced-motion`) by default. Visitors can override it with the "Turn on motion" notice in the hero or the "Motion" toggle in the footer; the choice is stored in `localStorage` under `khalid-motion` (`"on"` or `"off"`). Everything (CSS, the 3D scene, the card tilt) reads one decision from `src/motion.ts`, exposed as `<html data-motion="reduced|normal">`. To test: set the OS to reduce animations, or use DevTools > Rendering > "Emulate CSS media feature prefers-reduced-motion".
