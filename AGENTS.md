# Water Drunk

Vanilla JS water intake tracker. HTML/CSS/JS only — no frameworks, no bundlers, no build step.

## Commands

No build, test, lint, or typecheck commands are configured. To preview: open `index.html` in a browser or use `npx serve .`

## Architecture

- `index.html` — single-page app entrypoint
- `css/` — all styles
- `js/` — all application logic
- `sw.js` — service worker (cache-first for offline support)
- `manifest.json` — PWA manifest
- `icons/` — SVG + PNG icons for PWA/iOS home screen
- Data is persisted in `localStorage` keyed by date (`YYYY-MM-DD`)
- No backend, no database, no API calls

## Conventions

- Dates use `YYYY-MM-DD` format (ISO 8601) everywhere
- Water amounts in milliliters (`number`)
- One HTML file, one entrypoint — no routing
- Keep the app visually polished: thoughtful color palette, smooth transitions, responsive layout
- All user-facing text in Spanish
