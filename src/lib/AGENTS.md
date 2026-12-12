# lib/

Framework-free helpers. No React, no browser-only side effects beyond what a helper needs.

- `validateFile.ts` — extension + magic-byte validation, size limits, accepted input list.
- `format.ts` — byte and duration formatting for the UI.

Add a new file here when logic is reusable and testable in isolation; otherwise keep it in a component or hook.
