# components/

Presentational React components. They receive props and render; side effects live in `hooks/` or `features/`.

- `Header.tsx` / `ThemeToggle.tsx` / `Logo.tsx` — top bar, light/dark switch, and the PrivScan mark.
- `Dropzone.tsx` — drag-and-drop + file picker; shows validation errors.
- `FileCard.tsx` — selected document summary and actions (extract, cancel, remove, retry).
- `OutputPanel.tsx` / `CopyButton.tsx` — progress, errors, Markdown result, clipboard.
- `TapeMarquee.tsx` — decorative crossing marquee strips; CSS animation, with a measured repeat count so the strip is always full; reduced-motion aware.
- `icons.tsx` — shared inline SVG icons.

Keep components small, mobile-first, and styled with Tailwind utilities plus the `dark:` variant.
