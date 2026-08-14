import { describe, expect, it } from 'vitest'
import { parseInvestigationResult } from './investigator'

describe('parseInvestigationResult', () => {
  it('accepts a complete structured investigator result', () => {
    expect(parseInvestigationResult(JSON.stringify({ issueType: 'ui-layout', summary: 'Panel overlaps cards', rootCause: 'Negative margin', relevantFiles: ['src/styles.css'], suggestedInvestigationPath: ['Inspect .checkout-summary'], confidence: 0.91 }))).toMatchObject({ issueType: 'ui-layout', confidence: 0.91 })
  })

  it('rejects results missing required fields', () => {
    expect(() => parseInvestigationResult('{"summary":"missing fields"}')).toThrow('invalid investigation result')
  })
})
