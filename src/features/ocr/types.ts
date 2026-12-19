import type { DocumentKind } from '../../lib/validateFile'
import type { JobFailure, JobOutcome, JobProgress, JobSuccess } from '../jobs'

// OCR speaks the shared job vocabulary; these aliases keep the worker protocol readable.
export type OcrProgress = JobProgress
export type OcrSuccess = JobSuccess
export type OcrFailure = JobFailure
export type OcrOutcome = JobOutcome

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
