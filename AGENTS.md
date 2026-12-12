# AGENTS.md

PrivScan is a browser-only document OCR app: upload a PDF or image, get Markdown back. All inference runs client-side in WebAssembly; there is no backend.

## Start here

- `README.md` — what the product is and how to run it.
- `src/AGENTS.md` — the frontend code, split by concern.
- `public/AGENTS.md` — static assets served as-is.

## Commands

- `bun install` — dependencies
- `bun run dev` — dev server
- `bun run build` — typecheck + production build
- `bun run lint` — oxlint

## Ground rules

- Never add a server or send documents off-device. Privacy is the product.
- OCR must run in a Web Worker, never on the main thread.
- Process large PDFs in bounded batches; never load a whole document's output into memory at once.
- Keep the UI minimal, responsive, and accessible in both light and dark mode.
