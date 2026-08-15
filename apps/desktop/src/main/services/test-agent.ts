import type { ProjectMetadata } from './project-scanner'
import type { InvestigationResult } from './investigator'

export type TestPlan = { testRecommended: boolean; testFile: string | null; testCommand: string | null; reproduction: string; rationale: string }

export function buildTestPlan(project: ProjectMetadata, finding: InvestigationResult): TestPlan {
  const visual = finding.issueType.includes('layout') || finding.issueType.includes('visual')
  return {
    testRecommended: !visual,
    testFile: visual ? null : project.testDirectories[0] ? `${project.testDirectories[0]}/regression.test.tsx` : null,
    testCommand: project.testCommand,
    reproduction: finding.summary,
    rationale: visual ? 'A screenshot-driven layout defect needs visual/browser coverage; do not add a brittle unit test automatically.' : 'A focused regression test is appropriate for this functional issue.'
  }
}

export async function createRegressionTest(projectPath: string, finding: InvestigationResult): Promise<{ summary: string }> {
  const { Codex } = await import('@openai/codex-sdk')
  const thread = new Codex().startThread({ workingDirectory: projectPath, sandboxMode: 'workspace-write', approvalPolicy: 'never', networkAccessEnabled: false, webSearchMode: 'disabled' })
  const result = await thread.run([
    'Create the smallest focused regression test for this confirmed issue. Prefer the project test directory; do not place Node-only test helpers under browser application source. Modify only a test file inside the selected project. Do not modify application source, install packages, delete files, use the network, or run commands other than the project test command. Run the existing test command after creating the test and report the result.',
    `Confirmed issue: ${finding.summary}`,
    `Likely cause: ${finding.rootCause}`,
    `Relevant files: ${finding.relevantFiles.join(', ')}`
  ].join('\n'))
  return { summary: result.finalResponse }
}
