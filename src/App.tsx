import { useCallback, useRef, useState } from 'react'
import { Dropzone } from './components/Dropzone'
import { FileCard } from './components/FileCard'
import { Header } from './components/Header'
import { LockIcon } from './components/icons'
import { OutputPanel } from './components/OutputPanel'
import { TapeMarquee } from './components/TapeMarquee'
import { useOcrJob } from './hooks/useOcrJob'
import { useTheme } from './hooks/useTheme'
import { validateFile, type DocumentKind } from './lib/validateFile'

export default function App() {
  const { theme, toggle } = useTheme()
  const { state, start, cancel, reset } = useOcrJob()

  const [file, setFile] = useState<File | null>(null)
  const [kind, setKind] = useState<DocumentKind | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const validationId = useRef(0)

  const handleFile = useCallback(
    async (candidate: File) => {
      const id = ++validationId.current
      setChecking(true)
      setFileError(null)
      const result = await validateFile(candidate)
      if (id !== validationId.current) return // a newer file was chosen meanwhile
      setChecking(false)

      if (!result.ok) {
        setFile(null)
        setKind(null)
        setFileError(result.error)
        reset()
        return
      }

      setFile(candidate)
      setKind(result.kind)
      reset()
    },
    [reset],
  )

  const handleRemove = useCallback(() => {
    if (state.status === 'running') return
    setFile(null)
    setKind(null)
    setFileError(null)
    reset()
  }, [reset, state.status])

  return (
    <div className="flex min-h-full flex-col overflow-x-clip">
      <Header theme={theme} onToggleTheme={toggle} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-7 sm:mb-9">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50/70 px-2.5 py-1 text-[11px] font-medium tracking-wide text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300">
            <LockIcon className="size-3" />
            On-device OCR
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Documents to Markdown, in your browser.
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-[15px] dark:text-zinc-400">
            Drop in a PDF or a scan. The text is read on your device, so your document never
            leaves it.
          </p>
        </div>

        <TapeMarquee />

        <div className="space-y-4">
          {file && kind ? (
            <FileCard
              file={file}
              kind={kind}
              status={state.status}
              onStart={() => void start(file, kind)}
              onCancel={cancel}
              onRemove={handleRemove}
            />
          ) : (
            <Dropzone onFile={(candidate) => void handleFile(candidate)} error={fileError} busy={checking} />
          )}

          <OutputPanel state={state} />
        </div>
      </main>

      <footer className="mx-auto w-full max-w-3xl px-4 pb-6 sm:px-6">
        <p className="flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-600">
          <LockIcon className="size-3.5" />
          Runs locally with LiteParse and OCRia-Nano. No uploads, no accounts.
        </p>
      </footer>
    </div>
  )
}
