/** Progress reported by either engine while a document is processed. */
export type JobProgress =
  | { stage: 'loading-engine' }
  | { stage: 'parsing'; page: number; totalPages: number }
  | { stage: 'converting' }

export interface JobSuccess {
  /** Markdown for the whole document. */
  markdown: string
  /** Pages in the source document, when the engine knows (0 otherwise). */
  totalPages: number
  /** Pages that produced output. */
  parsedPages: number
  /** True when OCR output came from several bounded batches. */
  batched: boolean
}

export interface JobFailure {
  /** User-facing message, safe to render as-is. */
  message: string
  /** Short technical detail for the console, never shown by default. */
  detail?: string
  /** Engine error code, when it has one (e.g. anydoc's `needsOcr`). */
  code?: string
}

export type JobOutcome =
  | { status: 'done'; result: JobSuccess }
  | { status: 'error'; error: JobFailure }
  | { status: 'cancelled' }

export type JobState =
  | { status: 'idle' }
  | { status: 'running'; progress: JobProgress; startedAt: number }
  | { status: 'done'; result: JobSuccess; elapsedMs: number }
  | { status: 'error'; error: JobFailure }
  | { status: 'cancelled' }
