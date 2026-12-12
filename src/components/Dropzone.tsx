import { useRef, useState } from 'react'
import { ACCEPTED_INPUT } from '../lib/validateFile'
import { AlertIcon, UploadIcon } from './icons'

interface DropzoneProps {
  onFile: (file: File) => void
  error?: string | null
  busy?: boolean
}

export function Dropzone({ onFile, error, busy = false }: DropzoneProps) {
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
          'flex flex-col items-center justify-center rounded-xl border border-dashed px-5 py-10 text-center transition-colors sm:py-14',
          dragging
            ? 'border-zinc-900 bg-zinc-100 dark:border-zinc-100 dark:bg-zinc-900'
            : 'border-zinc-300 bg-white hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900/40 dark:hover:border-zinc-500',
          busy ? 'pointer-events-none opacity-60' : '',
        ].join(' ')}
      >
        <span className="flex size-10 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          <UploadIcon className="size-5" />
        </span>
        <p className="mt-4 text-sm font-medium">
          {dragging ? 'Drop to add your document' : 'Drop a document here'}
        </p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          PDF, PNG, JPEG, WebP, TIFF, BMP, GIF or SVG. Up to 100 MB for PDFs, 25 MB for images.
        </p>
        <button
          type="button"
          onClick={openPicker}
          disabled={busy}
          className="mt-5 inline-flex h-9 items-center rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {busy ? 'Checking…' : 'Choose file'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_INPUT}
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
          className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-red-600 dark:text-red-400"
        >
          <AlertIcon className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  )
}
