import init, {
  formatFromBytes,
  formatFromPath,
  toMarkdownBytes,
} from '@firecrawl/anydoc-wasm'
import wasmUrl from '@firecrawl/anydoc-wasm/anydoc_wasm_bg.wasm?url'
import type { JobFailure } from '../jobs'
import type { ConvertInbound, ConvertOutbound, ConvertRequest } from './types'

const workerSelf = self as unknown as {
  postMessage: (message: ConvertOutbound) => void
  addEventListener: (
    type: 'message',
    listener: (event: MessageEvent<ConvertInbound>) => void,
  ) => void
}

function post(message: ConvertOutbound) {
  workerSelf.postMessage(message)
}

let wasmReady: Promise<void> | null = null

async function ensureWasm() {
  wasmReady ??= init(wasmUrl).then(() => undefined)
  await wasmReady
}

function failure(error: unknown): JobFailure {
  const code = (error as { code?: string } | null)?.code
  const detail = error instanceof Error ? error.message : String(error)

  switch (code) {
    case 'needsOcr':
      return {
        code,
        message: 'This PDF has scanned pages that need OCR. Switch to OCR mode to read them.',
        detail,
      }
    case 'encrypted':
      return {
        code,
        message: 'This document is encrypted or password-protected.',
        detail,
      }
    case 'unsupported':
      return {
        code,
        message: 'This file type isn’t supported for fast conversion.',
        detail,
      }
    case 'malformed':
      return {
        code,
        message: 'This document couldn’t be read. It may be corrupted.',
        detail,
      }
    case 'resourceLimit':
      return {
        code,
        message: 'This document is too large or complex to convert safely in the browser.',
        detail,
      }
    case 'missingPart':
      return {
        code,
        message: 'This document is incomplete and couldn’t be converted.',
        detail,
      }
    default:
      return { message: 'Couldn’t convert this document.', detail }
  }
}

async function runConvert(message: ConvertRequest) {
  const { id, buffer, fileName } = message

  try {
    post({ type: 'progress', id, progress: { stage: 'loading-engine' } })
    await ensureWasm()

    post({ type: 'progress', id, progress: { stage: 'converting' } })

    const bytes = new Uint8Array(buffer)
    const format = formatFromPath(fileName) ?? formatFromBytes(bytes) ?? null
    const markdown = toMarkdownBytes(bytes, format)

    post({
      type: 'done',
      id,
      result: {
        markdown: markdown.trim(),
        totalPages: 0,
        parsedPages: 0,
        batched: false,
      },
    })
  } catch (error) {
    post({ type: 'error', id, error: failure(error) })
  }
}

workerSelf.addEventListener('message', (event) => {
  if (event.data.type === 'convert') void runConvert(event.data)
})
