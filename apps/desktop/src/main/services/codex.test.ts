import { describe, expect, it } from 'vitest'
import { buildRepositoryAnalysisPrompt } from './codex'

describe('buildRepositoryAnalysisPrompt', () => {
  it('includes project context and strict read-only guidance', () => {
    const prompt = buildRepositoryAnalysisPrompt({ language: 'TypeScript', framework: 'React', packageManager: 'npm', testCommand: 'npm test', buildCommand: 'npm run build', devCommand: 'npm run dev', entryPoints: ['src/main.tsx'], testDirectories: ['src/__tests__'], importantFiles: ['package.json', 'src'], summary: 'TypeScript React project using npm' })
    expect(prompt).toContain('Do not modify files')
    expect(prompt).toContain('src/main.tsx')
  })
})
