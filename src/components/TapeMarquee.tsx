import { useLayoutEffect, useRef, useState, type RefObject } from 'react'

const VALUE_PROPS = [
  '100% on-device',
  'No uploads',
  'Private by design',
  'PDF to Markdown',
  'Tables to Markdown',
]

const FORMATS = ['PDF', 'PNG', 'JPEG', 'WebP', 'TIFF', 'BMP', 'GIF', 'SVG']

/**
 * How many copies of the content one half of the track needs so that half is
 * at least as wide as the visible strip. Two halves then loop seamlessly with
 * `translateX(-50%)` and the strip is never empty.
 */
function useCopies(
  containerRef: RefObject<HTMLDivElement | null>,
  copyRef: RefObject<HTMLDivElement | null>,
) {
  const [copies, setCopies] = useState(2)

  useLayoutEffect(() => {
    const container = containerRef.current
    const copy = copyRef.current
    if (!container || !copy) return

    const update = () => {
      const unit = copy.getBoundingClientRect().width
      if (unit <= 0) return
      setCopies(Math.max(1, Math.ceil(container.clientWidth / unit)))
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    observer.observe(copy)
    return () => observer.disconnect()
  }, [containerRef, copyRef])

  return copies
}

interface TapeProps {
  items: string[]
  tone: 'amber' | 'dark'
  direction: 'left' | 'right'
  duration: number
}

function Tape({ items, tone, direction, duration }: TapeProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const copies = useCopies(containerRef, copyRef)

  const animation =
    direction === 'left'
      ? `marquee-left ${duration}s linear infinite`
      : `marquee-right ${duration}s linear infinite`

  const copy = (index: number) => (
    <div
      key={index}
      ref={index === 0 ? copyRef : undefined}
      className="flex shrink-0 items-center"
    >
      {items.map((item) => (
        <span
          key={item}
          className="flex items-center gap-3 px-3 text-[10px] font-semibold whitespace-nowrap uppercase tracking-[0.2em] sm:text-[11px]"
        >
          {item}
          <span className="text-[7px] opacity-50">✦</span>
        </span>
      ))}
    </div>
  )

  return (
    <div
      ref={containerRef}
      className={[
        'overflow-hidden border-y py-2.5 shadow-sm',
        tone === 'amber'
          ? 'border-amber-600/25 bg-amber-400 text-zinc-950'
          : 'border-zinc-700/60 bg-zinc-900 text-zinc-100 dark:bg-zinc-800',
      ].join(' ')}
    >
      <div
        className="flex w-max will-change-transform motion-reduce:animate-none"
        style={{ animation }}
      >
        {Array.from({ length: copies * 2 }, (_, index) => copy(index))}
      </div>
    </div>
  )
}

/** Decorative crossing marquee strips. Purely presentational. */
export function TapeMarquee() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative my-7 select-none">
      <div className="ml-[calc(50%_-_50vw)] w-screen overflow-hidden py-5">
        <div className="rotate-[-0.7deg]">
          <Tape items={VALUE_PROPS} tone="amber" direction="left" duration={38} />
        </div>
        <div className="mt-1.5 rotate-[0.5deg]">
          <Tape items={FORMATS} tone="dark" direction="right" duration={46} />
        </div>
      </div>
    </div>
  )
}
