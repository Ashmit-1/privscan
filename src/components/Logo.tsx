interface LogoProps {
  className?: string
}

/** PrivScan mark: scan brackets around a keyhole. */
export function Logo({ className }: LogoProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-zinc-900 dark:fill-zinc-100" />
      <g
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-zinc-50 dark:stroke-zinc-900"
      >
        <path d="M9 13V9h4M23 13V9h-4M9 19v4h4M23 19v4h-4" />
      </g>
      <g className="fill-amber-400">
        <circle cx="16" cy="14.2" r="2.8" />
        <path d="M14.9 16.2h2.2l.9 5.3h-4z" />
      </g>
    </svg>
  )
}
