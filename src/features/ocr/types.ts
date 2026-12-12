import type { DocumentKind } from '../../lib/validateFile'

/** What the worker reports while a document is being processed. */
export type OcrProgress =
  | { stage: 'loading-engine' }
  | { stage: 'parsing'; page: number; totalPages: number }

export interface OcrSuccess {
  /** Markdown for the whole document. */
  markdown: string
  /** Pages in the source document. */
  totalPages: number
  /** Pages that produced output (may be fewer than total for images). */
  parsedPages: number
  /** True when the output came from several bounded batches. */
  batched: boolean
}

export interface OcrFailure {
  /** User-facing message, safe to render as-is. */
  message: string
  /** Short technical detail for the console, never shown by default. */
  detail?: string
}

export type OcrOutcome =
  | { status: 'done'; result: OcrSuccess }
  | { status: 'error'; error: OcrFailure }
  | { status: 'cancelled' }

export interface ParseRequest {
  type: 'parse'
  id: number
  buffer: ArrayBuffer
  fileName: string
  kind: DocumentKind
}

export interface CancelRequest {
  type: 'cancel'
  id: number
}

export type WorkerInbound = ParseRequest | CancelRequest

export type WorkerOutbound =
  | { type: 'progress'; id: number; progress: OcrProgress }
  | { type: 'done'; id: number; result: OcrSuccess }
  | { type: 'error'; id: number; error: OcrFailure }
  | { type: 'cancelled'; id: number }
