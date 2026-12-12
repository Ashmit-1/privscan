# src/

Frontend source. `main.tsx` mounts `App.tsx`; `index.css` holds Tailwind and theme tokens.

## Where to go

- `components/` — presentational React components (header, dropzone, output panel, buttons).
- `features/ocr/` — OCR engine: Web Worker, message protocol, and the client that talks to it.
- `hooks/` — stateful React hooks (theme, OCR job lifecycle, clipboard).
- `lib/` — framework-free helpers (file validation, formatting).

Keep components dumb and put side effects in hooks or `features/ocr`. No document bytes may ever leave the browser.
