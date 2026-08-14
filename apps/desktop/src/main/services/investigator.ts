import type { ProjectMetadata } from './project-scanner'

export type InvestigationResult = {
  issueType: string
  summary: string
  rootCause: string
  relevantFiles: string[]
  suggestedInvestigationPath: string[]
  confidence: number
}

const schema = {
  type: 'object',
  properties: {
    issueType: { type: 'string' },
    summary: { type: 'string' },
    rootCause: { type: 'string' },
    relevantFiles: { type: 'array', items: { type: 'string' } },
    suggestedInvestigationPath: { type: 'array', items: { type: 'string' } },
    confidence: { type: 'number', minimum: 0, maximum: 1 }
  },
  required: ['issueType', 'summary', 'rootCause', 'relevantFiles', 'suggestedInvestigationPath', 'confidence'],
  additionalProperties: false
} as const

export function parseInvestigationResult(value: string): InvestigationResult {
  const result = JSON.parse(value) as InvestigationResult
  if (!result.issueType || !result.summary || !result.rootCause || !Array.isArray(result.relevantFiles) || !Array.isArray(result.suggestedInvestigationPath) || typeof result.confidence !== 'number' || result.confidence < 0 || result.confidence > 1) {
    throw new Error('Codex returned an invalid investigation result.')
  }
  return result
}

export async function investigate(projectPath: string, project: ProjectMetadata, screenshotPath: string, description: string): Promise<InvestigationResult> {
  const { Codex } = await import('@openai/codex-sdk')
  const codex = new Codex()
  const thread = codex.startThread({ workingDirectory: projectPath, sandboxMode: 'read-only', approvalPolicy: 'never', networkAccessEnabled: false, webSearchMode: 'disabled' })
  const prompt = [
    'You are the VisionFix Investigator. Analyze the supplied screenshot and repository to identify the likely bug. Do not modify files, install dependencies, use network access, or run state-changing commands.',
    `Project: ${project.summary}. Entry points: ${project.entryPoints.join(', ') || 'none'}.`,
    `User description: ${description.trim() || 'No additional description was supplied.'}`,
    'Return only the requested JSON. Prefer evidence from actual repository files. Set confidence conservatively.'
  ].join('\n')
  const result = await thread.run([{ type: 'text', text: prompt }, { type: 'local_image', path: screenshotPath }], { outputSchema: schema })
  return parseInvestigationResult(result.finalResponse)
}
