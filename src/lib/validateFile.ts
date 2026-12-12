export const PDF_SIZE_LIMIT = 100 * 1024 * 1024 // 100 MB
export const IMAGE_SIZE_LIMIT = 25 * 1024 * 1024 // 25 MB

export const ACCEPTED_INPUT =
  '.pdf,.png,.jpg,.jpeg,.webp,.tif,.tiff,.bmp,.gif,.svg,' +
  'application/pdf,image/png,image/jpeg,image/webp,image/tiff,image/bmp,image/gif,image/svg+xml'

export type DocumentKind = 'pdf' | 'image'

export type ValidationResult =
  | { ok: true; kind: DocumentKind }
  | { ok: false; error: string }

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'tif', 'tiff', 'bmp', 'gif', 'svg']

const SUPPORTED_LIST = 'PDF, PNG, JPEG, WebP, TIFF, BMP, GIF or SVG'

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

/**
 * Validate a dropped/selected file by extension *and* content signature.
 * A renamed `.exe` will never pass, and neither will a corrupt PDF.
 */
export async function validateFile(file: File): Promise<ValidationResult> {
  const ext = extensionOf(file.name)

  const isPdf = ext === 'pdf'
  const isImage = IMAGE_EXTENSIONS.includes(ext)

  if (!isPdf && !isImage) {
    return {
      ok: false,
      error: `“${file.name}” isn’t a supported document. Upload a ${SUPPORTED_LIST} file.`,
    }
  }

  const limit = isPdf ? PDF_SIZE_LIMIT : IMAGE_SIZE_LIMIT
  if (file.size > limit) {
    return {
      ok: false,
      error: `“${file.name}” is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). The limit is ${limit / 1024 / 1024} MB for ${isPdf ? 'PDFs' : 'images'}.`,
    }
  }

  if (file.size === 0) {
    return { ok: false, error: `“${file.name}” is empty.` }
  }

  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer())

  if (isPdf) {
    if (!startsWith(head, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
      return {
        ok: false,
        error: `“${file.name}” is named .pdf but doesn’t look like a PDF. It may be corrupted or renamed.`,
      }
    }
    return { ok: true, kind: 'pdf' }
  }

  let matches = false
  switch (ext) {
    case 'png':
      matches = startsWith(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      break
    case 'jpg':
    case 'jpeg':
      matches = startsWith(head, [0xff, 0xd8, 0xff])
      break
    case 'gif':
      matches = ascii(head, 0, 4) === 'GIF8'
      break
    case 'bmp':
      matches = ascii(head, 0, 2) === 'BM'
      break
    case 'webp':
      matches = ascii(head, 0, 4) === 'RIFF' && ascii(head, 8, 12) === 'WEBP'
      break
    case 'tif':
    case 'tiff':
      matches =
        startsWith(head, [0x49, 0x49, 0x2a, 0x00]) || startsWith(head, [0x4d, 0x4d, 0x00, 0x2a])
      break
    case 'svg':
      matches = await looksLikeSvg(file)
      break
  }

  if (!matches) {
    return {
      ok: false,
      error: `“${file.name}” is named .${ext} but its contents don’t match that format. It may be corrupted or renamed.`,
    }
  }

  return { ok: true, kind: 'image' }
}
