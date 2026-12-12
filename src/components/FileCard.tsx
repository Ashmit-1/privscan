import { formatBytes } from '../lib/format'
import type { DocumentKind } from '../lib/validateFile'
import type { OcrJobState } from '../hooks/useOcrJob'
import { FileIcon, ImageIcon, XIcon } from './icons'

interface FileCardProps {
  file: File
  kind: DocumentKind
  status: OcrJobState['status']
  onStart: () => void
  onCancel: () => void
  onRemove: () => void
}

const primary =
  'inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300'
const secondary =
  'inline-flex h-9 items-center justify-center rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800'

export function FileCard({ file, kind, status, onStart, onCancel, onRemove }: FileCardProps) {
  const Icon = kind === 'pdf' ? FileIcon : ImageIcon

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          <Icon className="size-4.5" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium" title={file.name}>
            {file.name}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {formatBytes(file.size)} · {kind === 'pdf' ? 'PDF' : 'Image'}
            {status === 'running' ? ' · processing' : ''}
          </p>
        </div>

        <button
          type="button"
          onClick={onRemove}
          disabled={status === 'running'}
          aria-label="Remove document"
          title="Remove document"
          className="flex size-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-40 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {status === 'idle' ? (
          <button type="button" onClick={onStart} className={primary}>
            Extract text
          </button>
        ) : null}

        {status === 'running' ? (
          <button type="button" onClick={onCancel} className={secondary}>
            Cancel
          </button>
        ) : null}

        {status === 'error' || status === 'cancelled' ? (
          <>
            <button type="button" onClick={onStart} className={primary}>
              Try again
            </button>
            <button type="button" onClick={onRemove} className={secondary}>
              New document
            </button>
          </>
        ) : null}

        {status === 'done' ? (
          <button type="button" onClick={onRemove} className={secondary}>
            New document
          </button>
        ) : null}
      </div>
    </div>
  )
}
