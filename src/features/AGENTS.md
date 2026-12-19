# features/

Engine bridges plus the shared job vocabulary.

- `jobs.ts` — `JobProgress`, `JobSuccess`, `JobFailure`, `JobOutcome`, `JobState`; both engines and the UI speak these types.
- `convert/` — fast text-layer conversion with anydoc (no OCR).
- `ocr/` — OCR of scans and images with OCRia-Nano.

Rules: engines run only in Web Workers, never upload document bytes, and report progress through `jobs.ts` so the UI stays engine-agnostic.
