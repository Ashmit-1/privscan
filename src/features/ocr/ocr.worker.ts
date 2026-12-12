import init, { LiteParse, OcriaNano } from '@llamaindex/liteparse-wasm'
import wasmUrl from '@llamaindex/liteparse-wasm/liteparse_wasm_bg.wasm?url'
import type {
  OcrFailure,
  OcrProgress,
  ParseRequest,
  WorkerInbound,
  WorkerOutbound,
} from './types'

// Render resolution for OCR. Higher reads small print better but costs time and memory.
const OCR_DPI = 200
// Pages per batch when streaming a long PDF. Bounds wasm + JS memory.
const BATCH_SIZE = 10
// Small PDFs are parsed in one pass so cross-page cleanup (headers/footers) works.
const WHOLE_DOCUMENT_PAGE_LIMIT = 15

const workerSelf = self as unknown as {
  postMessage: (message: WorkerOutbound) => void
  addEventListener: (
    type: 'message',
    listener: (event: MessageEvent<WorkerInbound>) => void,
  ) => void
}

// Point this at your own CDN in production; unset uses the release on Hugging Face.
const MODEL_BASE_URL = import.meta.env.VITE_OCRIA_MODEL_BASE_URL as string | undefined

function post(message: WorkerOutbound) {
  workerSelf.postMessage(message)
}

let wasmReady: Promise<void> | null = null
let engine: Promise<OcriaNano> | null = null
let activeJobId: number | null = null
let cancelRequested = false

async function loadEngine(): Promise<OcriaNano> {
  wasmReady ??= init(wasmUrl).then(() => undefined)
  await wasmReady
  engine ??= OcriaNano.fromUrl(MODEL_BASE_URL ? { baseUrl: MODEL_BASE_URL } : undefined).catch(
    (error: unknown) => {
      engine = null // allow a retry on the next job
      throw error
    },
  )
  return engine
}

function progress(id: number, update: OcrProgress) {
  post({ type: 'progress', id, progress: update })
}

function failure(error: unknown, fallback: string): OcrFailure {
  const detail = error instanceof Error ? error.message : String(error)
  const looksLikeNetwork =
    /fetch|network|failed to load|sha256|integrity|abort/i.test(detail) &&
    !/password|encrypt|invalid pdf|corrupt/i.test(detail)

  return {
    message: looksLikeNetwork
      ? 'Couldn’t load the OCR engine. Check your internet connection and try again.'
      : fallback,
    detail,
  }
}

async function runParse(message: ParseRequest) {
  const { id, buffer, kind } = message
  activeJobId = id
  cancelRequested = false

  let parser: LiteParse | undefined
  let session: Awaited<ReturnType<LiteParse['openBatchSession']>> | undefined

  try {
    progress(id, { stage: 'loading-engine' })
    const ocria = await loadEngine()

    if (cancelRequested) {
      post({ type: 'cancelled', id })
      return
    }

    parser = LiteParse.withOcriaNano(
      {
        ocrEnabled: true,
        outputFormat: 'markdown',
        imageMode: 'off',
        dpi: OCR_DPI,
        quiet: true,
      },
      ocria,
    )

    const bytes = new Uint8Array(buffer)

    if (kind === 'image') {
      const result = await parser.parse(bytes)
      post({
        type: 'done',
        id,
        result: {
          markdown: result.text.trim(),
          totalPages: result.totalPages,
          parsedPages: result.pages.length,
          batched: false,
        },
      })
      return
    }

    session = await parser.openBatchSession(bytes, BATCH_SIZE)
    const totalPages = session.totalPages

    if (totalPages <= WHOLE_DOCUMENT_PAGE_LIMIT) {
      session.free()
      session = undefined
      const result = await parser.parse(bytes)
      post({
        type: 'done',
        id,
        result: {
          markdown: result.text.trim(),
          totalPages: result.totalPages,
          parsedPages: result.pages.length,
          batched: false,
        },
      })
      return
    }

    const chunks: string[] = []
    let parsedPages = 0

    for (;;) {
      if (cancelRequested) {
        post({ type: 'cancelled', id })
        return
      }

      const batch = await session.nextBatch()
      if (!batch) break

      chunks.push(batch.result.text)
      parsedPages += batch.result.pages.length
      progress(id, { stage: 'parsing', page: batch.endPage, totalPages })
    }

    post({
      type: 'done',
      id,
      result: {
        markdown: chunks.join('\n\n').trim(),
        totalPages,
        parsedPages,
        batched: true,
      },
    })
  } catch (error) {
    post({
      type: 'error',
      id,
      error: failure(
        error,
        'Couldn’t read this document. It may be corrupted or password-protected.',
      ),
    })
  } finally {
    session?.free()
    parser?.free()
    if (activeJobId === id) activeJobId = null
  }
}

workerSelf.addEventListener('message', (event) => {
  const message = event.data

  if (message.type === 'cancel') {
    if (message.id === activeJobId) cancelRequested = true
    return
  }

  if (message.type === 'parse') {
    void runParse(message)
  }
})
