import { afterEach, describe, expect, it } from 'vitest'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { loadScreenshot } from './screenshot'

const directories: string[] = []
afterEach(async () => Promise.all(directories.splice(0).map((path) => rm(path, { recursive: true, force: true }))))

describe('loadScreenshot', () => {
  it('returns a PNG as a local data URL', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'visionfix-image-'))
    directories.push(directory)
    const image = join(directory, 'issue.png')
    await writeFile(image, Buffer.from([137, 80, 78, 71]))
    await expect(loadScreenshot(image)).resolves.toMatchObject({ filename: 'issue.png', mimeType: 'image/png', dataUrl: 'data:image/png;base64,iVBORw==' })
  })

  it('rejects unsupported input', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'visionfix-image-'))
    directories.push(directory)
    const file = join(directory, 'issue.gif')
    await writeFile(file, 'gif')
    await expect(loadScreenshot(file)).rejects.toThrow('PNG, JPEG, or WebP')
  })
})
