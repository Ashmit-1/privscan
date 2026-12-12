import type { DocumentKind } from '../../lib/validateFile'
import type { OcrOutcome, OcrProgress, WorkerInbound, WorkerOutbound } from './types'

interface ActiveJob {
  id: number
  resolve: (outcome: OcrOutcome) => void
  onProgress: (progress: OcrProgress) => void
}

/**
 * Owns the OCR Web Worker and enforces one job at a time.
 * Nothing here touches the network: the worker only downloads model files.
 */
export class OcrClient {
  private worker: Worker | null = null
  private job: ActiveJob | null = null
  private nextId = 1

  private ensureWorker(): Worker {
    if (this.worker) return this.worker

    const worker = new Worker(new URL('./ocr.worker.ts', import.meta.url), { type: 'module' })

    worker.addEventListener('message', (event: MessageEvent<WorkerOutbound>) => {
      const message = event.data
      if (!this.job || message.id !== this.job.id) return

      switch (message.type) {
        case 'progress':
          this.job.onProgress(message.progress)
          break
        case 'done':
          this.finish({ status: 'done', result: message.result })
          break
        case 'error':
          this.finish({ status: 'error', error: message.error })
          break
        case 'cancelled':
          this.finish({ status: 'cancelled' })
          break
      }
    })

    worker.addEventListener('error', () => {
      this.finish({
        status: 'error',
        error: { message: 'The OCR engine stopped unexpectedly. Please try again.' },
      })
      this.worker?.terminate()
      this.worker = null
    })

    this.worker = worker
    return worker
  }

  private finish(outcome: OcrOutcome) {
    const job = this.job
    this.job = null
    job?.resolve(outcome)
  }

  /** Start a job. Rejects if one is already running. */
  parse(
    file: File,
    kind: DocumentKind,
    onProgress: (progress: OcrProgress) => void,
  ): Promise<OcrOutcome> {
    if (this.job) return Promise.reject(new Error('An OCR job is already running'))

    const id = this.nextId++
    const worker = this.ensureWorker()

    return new Promise<OcrOutcome>((resolve) => {
      this.job = { id, resolve, onProgress }

      void (async () => {
        try {
          const buffer = await file.arrayBuffer()
          if (this.job?.id !== id) return // disposed while reading
          const message: WorkerInbound = {
            type: 'parse',
            id,
            buffer,
            fileName: file.name,
            kind,
          }
          worker.postMessage(message, [buffer])
        } catch (error) {
          if (this.job?.id !== id) return
          this.finish({
            status: 'error',
            error: {
              message: 'Couldn’t read this file from disk. Try selecting it again.',
              detail: error instanceof Error ? error.message : String(error),
            },
          })
        }
      })()
    })
  }

  /** Ask the worker to stop after the current batch. */
  cancel() {
    if (!this.job || !this.worker) return
    this.worker.postMessage({ type: 'cancel', id: this.job.id } satisfies WorkerInbound)
  }

  dispose() {
    this.worker?.terminate()
    this.worker = null
    this.job = null
  }
}
