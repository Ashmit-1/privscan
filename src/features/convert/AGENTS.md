# features/convert/

Fast, no-OCR conversion using `@firecrawl/anydoc-wasm`.

- `convert.worker.ts` — initializes the anydoc WASM module, detects the format (`formatFromPath` then `formatFromBytes`), and calls `toMarkdownBytes`. Runs in a Web Worker because anydoc calls are synchronous.
- `convertClient.ts` — main-thread owner of the worker. Cancellation terminates the worker (a synchronous conversion can't check messages), and the next job recreates it.
- `types.ts` — the worker message protocol.

anydoc converts PDFs and office documents but does no OCR: a scanned PDF throws `needsOcr`, surfaced as `JobFailure.code === 'needsOcr'` with a message telling the user to switch to OCR mode. Nothing here touches the network; the WASM file is bundled by Vite.
