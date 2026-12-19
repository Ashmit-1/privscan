import { useRef, useState } from 'react'
import { acceptedInput, modeFormats, type DocumentMode } from '../lib/validateFile'
import { AlertIcon, UploadIcon } from './icons'

interface DropzoneProps {
  mode: DocumentMode
  onFile: (file: File) => void
  error?: string | null
  busy?: boolean
}

export function Dropzone({ mode, onFile, error, busy = false }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const dragDepth = useRef(0)
  const [dragging, setDragging] = useState(false)

  const openPicker = () => inputRef.current?.click()

  const accept = (files: FileList | null) => {
    const file = files?.[0]
    if (file && !busy) onFile(file)
  }

  return (
    <div>
      <div
        onDragEnter={(event) => {
          event.preventDefault()
          dragDepth.current++
          setDragging(true)
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          event.preventDefault()
          dragDepth.current = Math.max(0, dragDepth.current - 1)
          if (dragDepth.current === 0) setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          dragDepth.current = 0
          setDragging(false)
          accept(event.dataTransfer.files)
        }}
        className={[
          'relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed px-5 py-10 text-center transition-all duration-200 sm:py-14',
          dragging
            ? 'border-amber-400 bg-amber-50/70 ring-4 ring-amber-500/10 dark:border-amber-500/60 dark:bg-amber-500/5'
            : 'border-zinc-300 bg-white/70 shadow-sm hover:border-amber-300 hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900/40 dark:hover:border-amber-500/40',
          busy ? 'pointer-events-none opacity-60' : '',
        ].join(' ')}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"
        />

        <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-b from-amber-50 to-amber-100 text-amber-600 ring-1 ring-amber-200/70 dark:from-amber-500/15 dark:to-amber-500/5 dark:text-amber-400 dark:ring-amber-500/20">
          <UploadIcon className="size-5.5" />
        </span>

        <p className="mt-4 text-[15px] font-medium">
          {dragging ? 'Drop to add your document' : 'Drop a document here'}
        </p>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {modeFormats(mode)}
          <span className="mx-1.5 text-zinc-300 dark:text-zinc-700">·</span>
          {mode === 'fast' ? 'up to 100 MB' : '100 MB PDFs, 25 MB images'}
        </p>

        <button
          type="button"
          onClick={openPicker}
          disabled={busy}
          className="mt-6 inline-flex h-10 items-center rounded-xl bg-amber-500 px-5 text-sm font-semibold text-zinc-950 shadow-sm transition-all hover:bg-amber-400 active:scale-[0.98] disabled:opacity-50"
        >
          {busy ? 'Checking…' : 'Choose file'}
        </button>

        <input
          ref={inputRef}
          type="file"
          accept={acceptedInput(mode)}
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            accept(event.target.files)
            event.target.value = ''
          }}
        />
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm leading-relaxed text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
        >
          <AlertIcon className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}
