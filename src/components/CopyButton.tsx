import { useCopy } from '../hooks/useCopy'
import { CheckIcon, CopyIcon } from './icons'

interface CopyButtonProps {
  text: string
}

export function CopyButton({ text }: CopyButtonProps) {
  const { copy, copied, failed } = useCopy()

  return (
    <button
      type="button"
      onClick={() => void copy(text)}
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-300 px-2.5 text-xs font-medium text-zinc-700 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-amber-500/30 dark:hover:bg-amber-500/10 dark:hover:text-amber-300"
    >
      {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
      {copied ? 'Copied' : failed ? 'Copy failed' : 'Copy'}
    </button>
  )
}
