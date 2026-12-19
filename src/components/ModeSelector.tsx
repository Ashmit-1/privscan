import type { DocumentMode } from '../lib/validateFile'
import { BoltIcon, LockIcon, ScanIcon } from './icons'

interface ModeSelectorProps {
  mode: DocumentMode
  onChange: (mode: DocumentMode) => void
  disabled?: boolean
}

const modes: Array<{ value: DocumentMode; label: string; icon: typeof BoltIcon }> = [
  { value: 'fast', label: 'Fast', icon: BoltIcon },
  { value: 'ocr', label: 'OCR', icon: ScanIcon },
]

export function ModeSelector({ mode, onChange, disabled = false }: ModeSelectorProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div
        role="group"
        aria-label="Conversion mode"
        className="inline-flex w-fit items-center gap-1 rounded-xl border border-zinc-200 bg-white p-1 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60"
      >
        {modes.map(({ value, label, icon: Icon }) => {
          const active = mode === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              disabled={disabled}
              onClick={() => onChange(value)}
              className={[
                'inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors disabled:opacity-50',
                active
                  ? 'bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100',
              ].join(' ')}
            >
              <Icon className="size-3.5" />
              {label}
            </button>
          )
        })}
      </div>

      <div className="min-w-0 sm:text-right">
        <p className="text-xs font-medium">
          {mode === 'fast' ? 'No OCR · fastest' : 'Runs OCR · slower'}
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-zinc-500 sm:justify-end dark:text-zinc-400">
          <LockIcon className="size-3" />
          Both modes run on your device.
        </p>
      </div>
    </div>
  )
}
