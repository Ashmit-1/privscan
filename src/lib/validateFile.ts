export const FILE_SIZE_LIMIT = 100 * 1024 * 1024 // 100 MB
export const IMAGE_SIZE_LIMIT = 25 * 1024 * 1024 // 25 MB

/** `fast` converts text-based documents without OCR; `ocr` reads scans and images. */
export type DocumentMode = 'fast' | 'ocr'

export type DocumentKind = 'pdf' | 'image' | 'office' | 'text'

export type ValidationResult =
  | { ok: true; kind: DocumentKind }
  | { ok: false; error: string }

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'tif', 'tiff', 'bmp', 'gif', 'svg']

const OCR_EXTENSIONS = ['pdf', ...IMAGE_EXTENSIONS]

const FAST_EXTENSIONS = [
  'pdf',
  'doc',
  'docx',
  'docm',
  'ppt',
  'pps',
  'pot',
  'pptx',
  'pptm',
  'ppsx',
  'ppsm',
  'xls',
  'xlsx',
  'xlsm',
  'xlsb',
  'odt',
  'ods',
  'odp',
  'rtf',
  'epub',
  'csv',
]

const ZIP_EXTENSIONS = [
  'docx',
  'docm',
  'pptx',
  'pptm',
  'ppsx',
  'ppsm',
  'xlsx',
  'xlsm',
  'xlsb',
  'odt',
  'ods',
  'odp',
  'epub',
]

const OLE_EXTENSIONS = ['doc', 'ppt', 'pps', 'pot', 'xls']

const IMAGE_MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  bmp: 'image/bmp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
}

export function acceptedInput(mode: DocumentMode): string {
  const extensions = mode === 'fast' ? FAST_EXTENSIONS : OCR_EXTENSIONS
  const mimes =
    mode === 'fast'
      ? ['application/pdf']
      : ['application/pdf', ...Object.values(IMAGE_MIME)]

  return [...extensions.map((ext) => `.${ext}`), ...mimes].join(',')
}

export function modeSummary(mode: DocumentMode): string {
  return mode === 'fast'
    ? 'Text-based documents · no OCR · fastest'
    : 'Scanned PDFs and images · runs OCR · slower'
}

export function modeFormats(mode: DocumentMode): string {
  return mode === 'fast'
    ? 'PDF, Word, PowerPoint, Excel, OpenDocument, RTF, EPUB or CSV'
    : 'PDF, PNG, JPEG, WebP, TIFF, BMP, GIF or SVG'
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot === -1 ? '' : name.slice(dot + 1).toLowerCase()
}

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  if (bytes.length < signature.length) return false
  return signature.every((byte, i) => bytes[i] === byte)
}

function ascii(bytes: Uint8Array, start: number, end: number): string {
  return String.fromCharCode(...bytes.subarray(start, end))
}

async function looksLikeSvg(file: File): Promise<boolean> {
  const text = await file.slice(0, 2048).text()
  return /<svg[\s>]/i.test(text)
}

async function looksLikeText(file: File): Promise<boolean> {
  const sample = new Uint8Array(await file.slice(0, 2048).arrayBuffer())
  if (sample.includes(0)) return false
  // Non-fatal: the sample may end mid-character.
  return new TextDecoder('utf-8').decode(sample).length > 0
}

function kindFor(ext: string): DocumentKind {
  if (ext === 'pdf') return 'pdf'
  if (IMAGE_EXTENSIONS.includes(ext)) return 'image'
  if (ext === 'csv') return 'text'
  return 'office'
}

async function contentMatches(file: File, ext: string): Promise<boolean> {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer())

  if (ext === 'pdf') return startsWith(head, [0x25, 0x50, 0x44, 0x46, 0x2d]) // %PDF-
  if (ZIP_EXTENSIONS.includes(ext)) return startsWith(head, [0x50, 0x4b, 0x03, 0x04]) // PK..
  if (OLE_EXTENSIONS.includes(ext)) {
    return startsWith(head, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
  }
  if (ext === 'rtf') return ascii(head, 0, 5) === '{\\rtf'
  if (ext === 'csv') return looksLikeText(file)

  switch (ext) {
    case 'png':
      return startsWith(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    case 'jpg':
    case 'jpeg':
      return startsWith(head, [0xff, 0xd8, 0xff])
    case 'gif':
      return ascii(head, 0, 4) === 'GIF8'
    case 'bmp':
      return ascii(head, 0, 2) === 'BM'
    case 'webp':
      return ascii(head, 0, 4) === 'RIFF' && ascii(head, 8, 12) === 'WEBP'
    case 'tif':
    case 'tiff':
      return (
        startsWith(head, [0x49, 0x49, 0x2a, 0x00]) ||
        startsWith(head, [0x4d, 0x4d, 0x00, 0x2a])
      )
    case 'svg':
      return looksLikeSvg(file)
    default:
      return false
  }
}

/**
 * Validate a dropped/selected file for a mode by extension *and* content
 * signature. A renamed `.exe` will never pass, and neither will a corrupt PDF.
 */
export async function validateFile(
  file: File,
  mode: DocumentMode,
): Promise<ValidationResult> {
  const ext = extensionOf(file.name)
  const allowed = mode === 'fast' ? FAST_EXTENSIONS : OCR_EXTENSIONS

  if (!allowed.includes(ext)) {
    const otherMode: DocumentMode = mode === 'fast' ? 'ocr' : 'fast'
    const supportedElsewhere =
      (otherMode === 'fast' ? FAST_EXTENSIONS : OCR_EXTENSIONS).includes(ext)

    if (supportedElsewhere) {
      return {
        ok: false,
        error:
          otherMode === 'ocr'
            ? `“${file.name}” isn’t supported in Fast mode. Switch to OCR mode to read PDFs and images.`
            : `“${file.name}” isn’t supported in OCR mode. Switch to Fast mode for ${modeFormats('fast')}.`,
      }
    }

    return {
      ok: false,
      error: `“${file.name}” isn’t a supported document. ${mode === 'fast' ? 'Fast' : 'OCR'} mode accepts ${modeFormats(mode)}.`,
    }
  }

  const kind = kindFor(ext)
  const limit = kind === 'image' ? IMAGE_SIZE_LIMIT : FILE_SIZE_LIMIT

  if (file.size > limit) {
    return {
      ok: false,
      error: `“${file.name}” is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). The limit is ${limit / 1024 / 1024} MB for ${kind === 'image' ? 'images' : 'documents'}.`,
    }
  }

  if (file.size === 0) {
    return { ok: false, error: `“${file.name}” is empty.` }
  }

  if (!(await contentMatches(file, ext))) {
    return {
      ok: false,
      error: `“${file.name}” is named .${ext} but its contents don’t match that format. It may be corrupted or renamed.`,
    }
  }

  return { ok: true, kind }
}
