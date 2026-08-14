import { readFile, stat } from 'node:fs/promises'
import { extname, basename } from 'node:path'

const mimeTypes: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp'
}

export type ScreenshotPayload = {
  filename: string
  mimeType: string
  dataUrl: string
}

export async function loadScreenshot(filePath: string): Promise<ScreenshotPayload> {
  const mimeType = mimeTypes[extname(filePath).toLowerCase()]
  if (!mimeType) throw new Error('Choose a PNG, JPEG, or WebP image.')
  const details = await stat(filePath)
  if (details.size > 15 * 1024 * 1024) throw new Error('The screenshot must be 15 MB or smaller.')
  const contents = await readFile(filePath)
  return { filename: basename(filePath), mimeType, dataUrl: `data:${mimeType};base64,${contents.toString('base64')}` }
}
