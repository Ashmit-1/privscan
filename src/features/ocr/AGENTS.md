# features/ocr/

The OCR engine bridge. Everything here runs client-side.

- `ocr.worker.ts` — Web Worker: initializes the WASM module and OCRia-Nano models, parses documents (whole for images/small PDFs, bounded batches for large ones), reports progress, honors cancellation between batches.
- `ocrClient.ts` — main-thread client that owns the worker, matches message ids to one active job, and exposes `parse` / `cancel` / `dispose`.
- `types.ts` — the worker message protocol; result types alias the shared vocabulary in `../jobs.ts`.

OCR runs single-threaded in WASM: expect seconds per scanned page.

Rules: never do OCR on the main thread; never send file bytes anywhere except this worker; keep the model handle alive across jobs (it is expensive to load) but free per-job parsers and sessions.

## Model files

`OcriaNano.fromUrl` downloads and sha256-verifies the weights on first use, then the browser caches them. Set `VITE_OCRIA_MODEL_BASE_URL` (see `.env.example`) to serve them from your own CDN instead of Hugging Face. The handle is kept for the worker's lifetime; per-job parsers and parse sessions are freed in `finally`.
