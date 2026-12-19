import type { JobFailure, JobSuccess } from '../jobs'

export interface ConvertRequest {
  type: 'convert'
  id: number
  buffer: ArrayBuffer
  fileName: string
}

export type ConvertInbound = ConvertRequest

export type ConvertOutbound =
  | { type: 'progress'; id: number; progress: { stage: 'loading-engine' | 'converting' } }
  | { type: 'done'; id: number; result: JobSuccess }
  | { type: 'error'; id: number; error: JobFailure }
