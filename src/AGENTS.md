# src/

Frontend source. `main.tsx` mounts `App.tsx`; `index.css` holds Tailwind and theme tokens.

## Where to go

- `components/` — presentational React components (header, dropzone, output panel, tape marquee, buttons).
- `features/jobs.ts` — shared job vocabulary (progress, success, failure, state) used by both engines and the UI.
- `features/convert/` — fast anydoc conversion engine: Web Worker, message protocol, and its client.
- `features/ocr/` — OCR engine: Web Worker, message protocol, and the client that talks to it.
- `hooks/` — stateful React hooks (theme, document job lifecycle, clipboard).
- `lib/` — framework-free helpers (file validation, formatting).

Keep components presentational and put document/OCR side effects in hooks or `features/ocr`; local layout measurement may stay with its component. No document bytes may ever leave the browser.
