import type { ReactNode } from 'react'
import type { OcrJobState } from '../hooks/useOcrJob'
import { formatDuration } from '../lib/format'
import { CopyButton } from './CopyButton'
import { AlertIcon } from './icons'

interface OutputPanelProps {
  state: OcrJobState
}

function Panel({ children }: { children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
      {children}
    </section>
  )
}

export function OutputPanel({ state }: OutputPanelProps) {
  if (state.status === 'idle') return null

  if (state.status === 'running') {
    const { progress } = state
    const percent =
      progress.stage === 'parsing' && progress.totalPages > 0
        ? Math.min(100, Math.round((progress.page / progress.totalPages) * 100))
        : 0

    return (
      <Panel>
        <div className="p-5 sm:p-6" aria-live="polite">
          <div className="flex items-center gap-2.5">
            <span className="size-2 animate-pulse rounded-full bg-zinc-900 dark:bg-zinc-100" />
            <p className="text-sm font-medium">
              {progress.stage === 'loading-engine'
                ? 'Preparing the OCR engine'
                : `Reading page ${progress.page} of ${progress.totalPages}`}
            </p>
          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
            {progress.stage === 'loading-engine' ? (
              <div className="h-full w-1/3 animate-[indeterminate_1.4s_ease-in-out_infinite] rounded-full bg-zinc-900 dark:bg-zinc-100" />
            ) : (
              <div
                className="h-full rounded-full bg-zinc-900 transition-[width] duration-300 dark:bg-zinc-100"
                style={{ width: `${percent}%` }}
              />
            )}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {progress.stage === 'loading-engine'
              ? 'The first run downloads the model files once; later runs use the browser cache.'
              : 'Pages are processed in small batches so memory stays bounded.'}
          </p>
        </div>
      </Panel>
    )
  }

  if (state.status === 'error') {
    return (
      <Panel>
        <div className="flex items-start gap-3 p-5 sm:p-6" role="alert">
          <span className="mt-0.5 text-red-600 dark:text-red-400">
            <AlertIcon className="size-5" />
          </span>
          <div>
            <p className="text-sm font-medium text-red-700 dark:text-red-300">
              Something went wrong
            </p>
            <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {state.error.message}
            </p>
          </div>
        </div>
      </Panel>
    )
  }

  if (state.status === 'cancelled') {
    return (
      <Panel>
        <p className="p-5 text-sm text-zinc-600 sm:p-6 dark:text-zinc-400">
          Processing cancelled. You can try again with the same document.
        </p>
      </Panel>
    )
  }

  const { result, elapsedMs } = state
  const isEmpty = result.markdown.trim().length === 0

  return (
    <Panel>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div className="flex items-baseline gap-2">
          <h2 className="text-sm font-semibold">Markdown</h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            {result.totalPages} {result.totalPages === 1 ? 'page' : 'pages'} ·{' '}
            {formatDuration(elapsedMs)}
          </span>
        </div>
        {!isEmpty ? <CopyButton text={result.markdown} /> : null}
      </div>

      {isEmpty ? (
        <p className="p-5 text-sm text-zinc-600 sm:p-6 dark:text-zinc-400">
          No text was found in this document. It may be blank, or the scan may be too faint to
          read.
        </p>
      ) : (
        <pre className="scrollbar-subtle max-h-[65vh] overflow-auto whitespace-pre-wrap break-words p-4 font-mono text-[13px] leading-relaxed text-zinc-800 sm:p-5 dark:text-zinc-200">
          {result.markdown}
        </pre>
      )}
    </Panel>
  )
}
