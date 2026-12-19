<p align="center">
  <img src="public/favicon.svg" width="64" height="64" alt="PrivScan logo" />
</p>

# PrivScan

Turn PDFs and scans into clean Markdown, right in your browser.

PrivScan is a small web app that turns documents into Markdown. It can read the text layer of PDFs and office files, or run OCR on scans and images. Either way, everything runs on your device and nothing is uploaded to a server.

## Why

- **Private by default.** Your documents never leave your browser.
- **Works offline-ish.** Once the OCR models are downloaded, the browser caches them.
- **No account, no backend.** It's a static site.

## Two ways to convert

- **Fast (no OCR)** — reads the text layer of PDFs and office documents. Best for anything that was born digital.
- **OCR** — renders each page and reads the text with an OCR model. Slower, but it handles scans and images.

Both modes run entirely in your browser. Nothing is uploaded.

## What you can upload

**Fast mode:** PDF, Word (`.doc`, `.docx`), PowerPoint (`.ppt`, `.pptx`), Excel (`.xls`, `.xlsx`), OpenDocument (`.odt`, `.ods`, `.odp`), RTF, EPUB and CSV.

**OCR mode:** PDF documents and images (PNG, JPEG, WebP, TIFF, BMP, GIF, SVG).

Anything else is rejected before processing starts, with a clear message.

## Using it

1. Open the app and pick **Fast** or **OCR**.
2. Drop a document onto the page, or click to browse.
3. Press **Convert to Markdown** (or **Extract text** in OCR mode). The first OCR run downloads the models, so it takes a moment.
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

- Fast mode has no model download; OCR mode downloads its model files (a few tens of MB) on first use, then reuses the browser cache.
- Handwriting is not reliably supported; the model is built for printed text.
- OCR speed depends on your device. Expect a few seconds per scanned page.

## Built with

- [anydoc](https://github.com/firecrawl/anydoc) by Firecrawl for fast, text-layer conversion of PDFs and office documents.
- [LiteParse](https://github.com/run-llama/liteparse) for PDF parsing, layout and Markdown rendering.
- [OCRia-Nano](https://huggingface.co/llamaindex/OCRia-nano) from LlamaIndex for the OCR models that read scans and images on-device.

## License

The app code is MIT-licensed (see `LICENSE`). The OCR model weights are licensed separately by their authors (LlamaIndex) under a modified OpenRAIL license.
