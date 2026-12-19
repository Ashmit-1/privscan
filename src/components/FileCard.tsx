import { formatBytes } from '../lib/format'
import type { DocumentKind, DocumentMode } from '../lib/validateFile'
import type { JobState } from '../features/jobs'
import { FileIcon, ImageIcon, XIcon } from './icons'

interface FileCardProps {
  file: File
  kind: DocumentKind
  mode: DocumentMode
  status: JobState['status']
  onStart: () => void
  onCancel: () => void
  onRemove: () => void
}

const primary =
  'inline-flex h-9 items-center justify-center rounded-xl bg-amber-500 px-4 text-sm font-semibold text-zinc-950 shadow-sm transition-all hover:bg-amber-400 active:scale-[0.98] disabled:opacity-50'
const secondary =
  'inline-flex h-9 items-center justify-center rounded-xl border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-transparent dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/60'

const KIND_LABEL: Record<DocumentKind, string> = {
  pdf: 'PDF',
  image: 'Image',
  office: 'Document',
  text: 'Text',
}

export function FileCard({ file, kind, mode, status, onStart, onCancel, onRemove }: FileCardProps) {
  const Icon = kind === 'image' ? ImageIcon : FileIcon

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/40">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200/60 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-500/20">
          <Icon className="size-4.5" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium" title={file.name}>
            {file.name}
          </p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {formatBytes(file.size)} · {KIND_LABEL[kind]}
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
            {mode === 'fast' ? 'Convert to Markdown' : 'Extract text'}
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
