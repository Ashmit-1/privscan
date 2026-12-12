<p align="center">
  <img src="public/favicon.svg" width="64" height="64" alt="PrivScan logo" />
</p>

# PrivScan

Turn PDFs and scans into clean Markdown, right in your browser.

PrivScan is a small web app that reads text from documents using an OCR model that runs entirely on your device. Drop in a PDF or an image, wait while the pages are processed, and copy the Markdown output. Nothing is uploaded to a server.

## Why

- **Private by default.** Your documents never leave your browser.
- **Works offline-ish.** After the OCR models are downloaded once, they're cached by the browser.
- **No account, no backend.** It's a static site.

## What you can upload

- PDF documents (text-based or scanned)
- Images: PNG, JPEG, WebP, TIFF, BMP, GIF, SVG

Anything else is rejected before processing starts, with a clear message.

## Using it

1. Open the app.
2. Drop a document onto the page, or click to browse.
3. Press **Extract text** (the first run downloads the OCR models, so it takes a moment).
4. Copy the Markdown result.

Large documents are processed a few pages at a time, so the browser doesn't run out of memory. You can cancel a run while it's in progress.

## Running it locally

You'll need [Bun](https://bun.sh).

```sh
bun install
bun run dev
```

Then open the printed local URL.

To build the static site:

```sh
bun run build
```

The output lands in `dist/` and can be hosted on Cloudflare Pages, Vercel, Netlify, or any static file host.

## Good to know

- The first OCR run downloads the model files (a few tens of MB). Later runs reuse the browser cache.
- Handwriting is not reliably supported; the model is built for printed text.
- OCR speed depends on your device. Expect a few seconds per scanned page.

## Built with

- [LiteParse](https://github.com/run-llama/liteparse) for PDF parsing, layout and Markdown rendering.
- [OCRia-Nano](https://huggingface.co/llamaindex/OCRia-nano) from LlamaIndex for the OCR models that read your documents on-device.

## License

The app code is MIT-licensed (see `LICENSE`). The OCR model weights are licensed separately by their authors (LlamaIndex) under a modified OpenRAIL license.
