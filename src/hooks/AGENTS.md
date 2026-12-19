# hooks/

Stateful React hooks; the only place UI state machines live.

- `useTheme.ts` — light/dark theme, persisted in `localStorage` and applied to `<html>`.
- `useDocumentJob.ts` — runs one job through `OcrClient` or `ConvertClient` depending on the selected mode, exposes `idle | running | done | error | cancelled`.
- `useCopy.ts` — clipboard copy with "Copied" feedback and a legacy fallback.

Hooks may call `lib/` and `features/`; components call hooks. There is no SSR, but browser APIs (clipboard, localStorage, ResizeObserver) can still be unavailable, so guard them.
