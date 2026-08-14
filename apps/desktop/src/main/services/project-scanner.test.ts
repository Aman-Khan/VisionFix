import { afterEach, describe, expect, it } from 'vitest'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { scanProject } from './project-scanner'

const projects: string[] = []
afterEach(async () => Promise.all(projects.splice(0).map((path) => rm(path, { recursive: true, force: true }))))

describe('scanProject', () => {
  it('detects a TypeScript React project and its scripts', async () => {
    const project = await mkdtemp(join(tmpdir(), 'visionfix-project-'))
    projects.push(project)
    await mkdir(join(project, 'src', '__tests__'), { recursive: true })
    await Promise.all([
      writeFile(join(project, 'tsconfig.json'), '{}'),
      writeFile(join(project, 'src', 'main.tsx'), 'export {}'),
      writeFile(join(project, 'package.json'), JSON.stringify({ dependencies: { react: '^19.0.0' }, scripts: { test: 'vitest', build: 'vite build', dev: 'vite' } }))
    ])
    const metadata = await scanProject(project)
    expect(metadata).toMatchObject({ language: 'TypeScript', framework: 'React', packageManager: 'npm', testCommand: 'npm test', buildCommand: 'npm run build' })
    expect(metadata.entryPoints).toContain('src/main.tsx')
    expect(metadata.testDirectories).toContain('src/__tests__')
  })
})
