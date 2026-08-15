import type { InvestigationResult } from './investigator'

export async function applyFix(projectPath: string, finding: InvestigationResult): Promise<{ summary: string }> {
  const { Codex } = await import('@openai/codex-sdk')
  const thread = new Codex().startThread({ workingDirectory: projectPath, sandboxMode: 'workspace-write', approvalPolicy: 'never', networkAccessEnabled: false, webSearchMode: 'disabled' })
  const result = await thread.run([
    'Implement the smallest reasonable fix for this confirmed bug. Preserve unrelated behavior. Modify only application source needed for the fix; do not alter the regression test, install packages, delete files, use network access, or refactor unrelated code. Run the existing project test command and report changed files and results.',
    `Issue: ${finding.summary}`,
    `Root cause: ${finding.rootCause}`,
    `Relevant files: ${finding.relevantFiles.join(', ')}`
  ].join('\n'))
  return { summary: result.finalResponse }
}
