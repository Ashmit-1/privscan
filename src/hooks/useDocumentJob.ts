import { useCallback, useEffect, useRef, useState } from 'react'
import { ConvertClient } from '../features/convert/convertClient'
import type { JobOutcome, JobProgress, JobState } from '../features/jobs'
import { OcrClient } from '../features/ocr/ocrClient'
import type { DocumentKind, DocumentMode } from '../lib/validateFile'

/** Drives one document job at a time through either engine and exposes it as React state. */
export function useDocumentJob() {
  const ocrRef = useRef<OcrClient | null>(null)
  const convertRef = useRef<ConvertClient | null>(null)
  const modeRef = useRef<DocumentMode>('fast')
  const runIdRef = useRef(0)
  const startedAtRef = useRef(0)
  const [state, setState] = useState<JobState>({ status: 'idle' })

  useEffect(() => {
    return () => {
      ocrRef.current?.dispose()
      convertRef.current?.dispose()
      ocrRef.current = null
      convertRef.current = null
    }
  }, [])

  const start = useCallback(
    async (mode: DocumentMode, file: File, kind: DocumentKind) => {
      const runId = ++runIdRef.current
      modeRef.current = mode
      startedAtRef.current = Date.now()

      setState({
        status: 'running',
        progress: { stage: 'loading-engine' },
        startedAt: startedAtRef.current,
      })

      const onProgress = (progress: JobProgress) => {
        if (runIdRef.current !== runId) return
        setState((current) =>
          current.status === 'running' ? { ...current, progress } : current,
        )
      }

      let outcome: JobOutcome
      try {
        outcome =
          mode === 'fast'
            ? await (convertRef.current ??= new ConvertClient()).parse(file, onProgress)
            : await (ocrRef.current ??= new OcrClient()).parse(file, kind, onProgress)
      } catch (error) {
        outcome = {
          status: 'error',
          error: {
            message: 'The engine could not start. Please reload the page and try again.',
            detail: error instanceof Error ? error.message : String(error),
          },
        }
      }

      if (runIdRef.current !== runId) return
      const elapsedMs = Date.now() - startedAtRef.current

      switch (outcome.status) {
        case 'done':
          setState({ status: 'done', result: outcome.result, elapsedMs })
          break
        case 'error':
          console.error(
            'Document conversion failed:',
            outcome.error.detail ?? outcome.error.message,
          )
          setState({ status: 'error', error: outcome.error })
          break
        case 'cancelled':
          setState({ status: 'cancelled' })
          break
      }
    },
    [],
  )

  const cancel = useCallback(() => {
    if (modeRef.current === 'fast') convertRef.current?.cancel()
    else ocrRef.current?.cancel()
  }, [])

  const reset = useCallback(() => {
    runIdRef.current++
    setState({ status: 'idle' })
  }, [])

  return { state, start, cancel, reset }
}
