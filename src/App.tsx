import { useCallback, useRef, useState } from 'react'
import { Dropzone } from './components/Dropzone'
import { FileCard } from './components/FileCard'
import { Header } from './components/Header'
import { OutputPanel } from './components/OutputPanel'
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
    <div className="flex min-h-full flex-col">
      <Header theme={theme} onToggleTheme={toggle} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Documents to Markdown, in your browser.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Drop in a PDF or a scan. The text is read on your device, so your document never
            leaves it.
          </p>
        </div>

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
        <p className="text-xs text-zinc-400 dark:text-zinc-600">
          Runs locally with LiteParse and OCRia-Nano. No uploads, no accounts.
        </p>
      </footer>
    </div>
  )
}
