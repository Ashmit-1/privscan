import type { JobOutcome } from '../jobs'
import type { ConvertInbound, ConvertOutbound } from './types'

interface ActiveJob {
  id: number
  resolve: (outcome: JobOutcome) => void
  onProgress: (progress: { stage: 'loading-engine' | 'converting' }) => void
}

/**
 * Owns the anydoc conversion worker. Conversion is synchronous inside the
 * worker, so cancellation terminates the worker instead of waiting.
 */
export class ConvertClient {
  private worker: Worker | null = null
  private job: ActiveJob | null = null
  private nextId = 1

  private ensureWorker(): Worker {
    if (this.worker) return this.worker

    const worker = new Worker(new URL('./convert.worker.ts', import.meta.url), {
      type: 'module',
    })

    worker.addEventListener('message', (event: MessageEvent<ConvertOutbound>) => {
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
      }
    })

    worker.addEventListener('error', () => {
      this.finish({
        status: 'error',
        error: { message: 'The converter stopped unexpectedly. Please try again.' },
      })
      this.worker?.terminate()
      this.worker = null
    })

    this.worker = worker
    return worker
  }

  private finish(outcome: JobOutcome) {
    const job = this.job
    this.job = null
    job?.resolve(outcome)
  }

  parse(
    file: File,
    onProgress: (progress: { stage: 'loading-engine' | 'converting' }) => void,
  ): Promise<JobOutcome> {
    if (this.job) return Promise.reject(new Error('A conversion is already running'))

    const id = this.nextId++
    const worker = this.ensureWorker()

    return new Promise<JobOutcome>((resolve) => {
      this.job = { id, resolve, onProgress }

      void (async () => {
        try {
          const buffer = await file.arrayBuffer()
          if (this.job?.id !== id) return // disposed while reading
          const message: ConvertInbound = {
            type: 'convert',
            id,
            buffer,
            fileName: file.name,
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

  /** Hard cancel: the worker is terminated and will be recreated for the next job. */
  cancel() {
    if (!this.job) return
    this.worker?.terminate()
    this.worker = null
    this.finish({ status: 'cancelled' })
  }

  dispose() {
    this.worker?.terminate()
    this.worker = null
    this.job = null
  }
}
