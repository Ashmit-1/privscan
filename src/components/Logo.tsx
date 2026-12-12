interface LogoProps {
  className?: string
}

/** PrivScan mark: a shield holding document lines, crossed by a scan beam. */
export function Logo({ className }: LogoProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-zinc-900 dark:fill-zinc-100" />
      <g
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-zinc-50 dark:stroke-zinc-900"
      >
        <path
          d="M16 8.4l5.6 2.3v5.2c0 3.8-2.4 6-5.6 7.3-3.2-1.3-5.6-3.5-5.6-7.3v-5.2z"
          strokeWidth="1.8"
        />
        <path d="M13.2 13.6h5.6M13.2 16.8h5.6" strokeWidth="1.5" strokeOpacity="0.8" />
      </g>
      <path
        d="M7.5 15.6h17"
        className="stroke-zinc-50/60 dark:stroke-zinc-900/60"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeDasharray="1.6 2"
      />
    </svg>
  )
}
