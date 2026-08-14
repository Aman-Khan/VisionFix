import type { ProjectMetadata } from './project-scanner'

export type CodexAnalysis = {
  response: string
  usage: { inputTokens: number; outputTokens: number } | null
}

export function buildRepositoryAnalysisPrompt(project: ProjectMetadata): string {
  return [
    'Analyze this repository. Do not modify files, run commands that change state, install dependencies, or use the network.',
    'Identify: 1) framework, 2) entry point, 3) test command, and 4) important application directories.',
    'Return a concise developer-facing summary in plain text.',
    `Scanner summary: ${project.summary}`,
    `Detected entry points: ${project.entryPoints.join(', ') || 'none'}`,
    `Detected test directories: ${project.testDirectories.join(', ') || 'none'}`,
    `Detected important files: ${project.importantFiles.join(', ') || 'none'}`
  ].join('\n')
}

export async function analyzeRepository(projectPath: string, project: ProjectMetadata): Promise<CodexAnalysis> {
  // The Codex SDK is ESM-only. Native dynamic import keeps its installed package
  // location intact so it can find the companion Codex CLI binary.
  const { Codex } = await import('@openai/codex-sdk')
  const codex = new Codex()
  const thread = codex.startThread({
    workingDirectory: projectPath,
    sandboxMode: 'read-only',
    approvalPolicy: 'never',
    networkAccessEnabled: false,
    webSearchMode: 'disabled'
  })
  const result = await thread.run(buildRepositoryAnalysisPrompt(project))
  return {
    response: result.finalResponse,
    usage: result.usage ? { inputTokens: result.usage.input_tokens, outputTokens: result.usage.output_tokens } : null
  }
}
