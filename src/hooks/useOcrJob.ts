import { useCallback, useEffect, useRef, useState } from 'react'
import type { DocumentKind } from '../lib/validateFile'
import { OcrClient } from '../features/ocr/ocrClient'
import type { OcrFailure, OcrOutcome, OcrProgress, OcrSuccess } from '../features/ocr/types'

export type OcrJobState =
  | { status: 'idle' }
  | { status: 'running'; progress: OcrProgress; startedAt: number }
  | { status: 'done'; result: OcrSuccess; elapsedMs: number }
  | { status: 'error'; error: OcrFailure }
  | { status: 'cancelled' }

/** Drives one OCR job at a time and exposes it as React state. */
export function useOcrJob() {
  const clientRef = useRef<OcrClient | null>(null)
  const runIdRef = useRef(0)
  const startedAtRef = useRef(0)
  const [state, setState] = useState<OcrJobState>({ status: 'idle' })

  useEffect(() => {
    return () => {
      clientRef.current?.dispose()
      clientRef.current = null
    }
  }, [])

  const start = useCallback(async (file: File, kind: DocumentKind) => {
    const runId = ++runIdRef.current
    clientRef.current ??= new OcrClient()
    startedAtRef.current = Date.now()

    setState({
      status: 'running',
      progress: { stage: 'loading-engine' },
      startedAt: startedAtRef.current,
    })

    const outcome = await clientRef.current.parse(file, kind, (progress) => {
      if (runIdRef.current !== runId) return
      setState((current) =>
        current.status === 'running' ? { ...current, progress } : current,
      )
    }).catch((error: unknown): OcrOutcome => ({
      status: 'error',
      error: {
        message: 'The OCR engine could not start. Please reload the page and try again.',
        detail: error instanceof Error ? error.message : String(error),
      },
    }))

    if (runIdRef.current !== runId) return
    const elapsedMs = Date.now() - startedAtRef.current

    switch (outcome.status) {
      case 'done':
        setState({ status: 'done', result: outcome.result, elapsedMs })
        break
      case 'error':
        console.error('OCR failed:', outcome.error.detail ?? outcome.error.message)
        setState({ status: 'error', error: outcome.error })
        break
      case 'cancelled':
        setState({ status: 'cancelled' })
        break
    }
  }, [])

  const cancel = useCallback(() => {
    clientRef.current?.cancel()
  }, [])

  const reset = useCallback(() => {
    runIdRef.current++
    setState({ status: 'idle' })
  }, [])

  return { state, start, cancel, reset }
}
