import { useEffect, useState } from 'react'

type RepositoryInfo = {
  path: string
  isGitRepository: boolean
  branch: string | null
  status: string[]
  project: {
    language: string
    framework: string
    packageManager: string
    testCommand: string | null
    buildCommand: string | null
    devCommand: string | null
    entryPoints: string[]
    testDirectories: string[]
    importantFiles: string[]
    summary: string
  }
}

type ScreenshotInfo = {
  filename: string
  mimeType: string
  dataUrl: string
  width?: number
  height?: number
}

type InvestigationResult = { issueType: string; summary: string; rootCause: string; relevantFiles: string[]; suggestedInvestigationPath: string[]; confidence: number }

declare global {
  interface Window {
    visionfix: {
      app: { getInfo: () => Promise<{ name: string; version: string }> }
      repository: { select: () => Promise<RepositoryInfo | null> }
      screenshot: { select: () => Promise<Omit<ScreenshotInfo, 'width' | 'height'> | null> }
      codex: { analyzeRepository: (repository: RepositoryInfo) => Promise<{ response: string; usage: { inputTokens: number; outputTokens: number } | null }> }
      investigator: { run: (repository: RepositoryInfo, description: string) => Promise<InvestigationResult> }
    }
  }
}

export default function App(): React.JSX.Element {
  const [version, setVersion] = useState('')
  const [repository, setRepository] = useState<RepositoryInfo | null>(null)
  const [selectionError, setSelectionError] = useState('')
  const [screenshot, setScreenshot] = useState<ScreenshotInfo | null>(null)
  const [bugDescription, setBugDescription] = useState('')
  const [analysis, setAnalysis] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [investigation, setInvestigation] = useState<InvestigationResult | null>(null)
  const [isInvestigating, setIsInvestigating] = useState(false)

  useEffect(() => {
    void window.visionfix.app.getInfo().then((info) => setVersion(info.version))
  }, [])

  const selectRepository = async (): Promise<void> => {
    setSelectionError('')
    try {
      const selected = await window.visionfix.repository.select()
      if (selected) setRepository(selected)
    } catch (error) {
      setSelectionError(error instanceof Error ? error.message : 'Unable to inspect that directory.')
    }
  }

  const selectScreenshot = async (): Promise<void> => {
    setSelectionError('')
    try {
      const selected = await window.visionfix.screenshot.select()
      if (selected) setScreenshot(selected)
    } catch (error) {
      setSelectionError(error instanceof Error ? error.message : 'Unable to load that screenshot.')
    }
  }

  const analyzeWithCodex = async (): Promise<void> => {
    if (!repository) return
    setSelectionError('')
    setIsAnalyzing(true)
    setAnalysis('')
    try {
      const result = await window.visionfix.codex.analyzeRepository(repository)
      setAnalysis(result.response)
    } catch (error) {
      setSelectionError(error instanceof Error ? error.message : 'Codex analysis could not be completed.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const investigateBug = async (): Promise<void> => {
    if (!repository || !screenshot) return
    setSelectionError('')
    setIsInvestigating(true)
    setInvestigation(null)
    try { setInvestigation(await window.visionfix.investigator.run(repository, bugDescription)) }
    catch (error) { setSelectionError(error instanceof Error ? error.message : 'Investigation could not be completed.') }
    finally { setIsInvestigating(false) }
  }

  return (
    <main className="dashboard">
      <section className="hero">
        <p className="eyebrow">LOCAL DEVELOPER TOOL</p>
        <h1>VisionFix</h1>
        <p className="subtitle">Visual Debugging &amp; Development Assistant</p>
      </section>

      <section className="card" aria-label="Bug investigation setup">
        <button type="button" onClick={() => void selectRepository()}>Select Repository</button>
        <dl>
          <div><dt>Repository</dt><dd>{repository?.path ?? 'Not selected'}</dd></div>
          {repository && <>
            <div><dt>Git</dt><dd>{repository.isGitRepository ? `Repository${repository.branch ? ` · ${repository.branch}` : ''}` : 'Not a Git repository'}</dd></div>
            {repository.isGitRepository && <div><dt>Git status</dt><dd>{repository.status.length ? `${repository.status.length} changed file(s)` : 'Clean'}</dd></div>}
            <div><dt>Project</dt><dd>{repository.project.summary}</dd></div>
            <div><dt>Commands</dt><dd>{repository.project.testCommand ?? 'No test script'} · {repository.project.buildCommand ?? 'No build script'}</dd></div>
          </>}
          <div><dt>Screenshot</dt><dd>{screenshot ? screenshot.filename : 'No screenshot selected'}</dd></div>
        </dl>
        {selectionError && <p className="error" role="alert">{selectionError}</p>}
        <section className="screenshot-input" aria-label="Screenshot input">
          <button type="button" onClick={() => void selectScreenshot()}>Select Screenshot</button>
          {screenshot && <div className="screenshot-preview">
            <img
              src={screenshot.dataUrl}
              alt="Selected bug screenshot"
              onLoad={(event) => {
                const { naturalWidth, naturalHeight } = event.currentTarget
                setScreenshot((current) => {
                  if (!current || (current.width === naturalWidth && current.height === naturalHeight)) return current
                  return { ...current, width: naturalWidth, height: naturalHeight }
                })
              }}
            />
            <div><strong>{screenshot.filename}</strong><p>{screenshot.width && screenshot.height ? `${screenshot.width} × ${screenshot.height}px` : 'Reading dimensions…'}</p><button type="button" className="remove" onClick={() => setScreenshot(null)}>Remove</button></div>
          </div>}
        </section>
        <label htmlFor="bug-description">Bug Description <span>(optional)</span></label>
        <textarea id="bug-description" value={bugDescription} onChange={(event) => setBugDescription(event.target.value)} placeholder="Describe the visual or functional problem…" />
        <button className="primary" type="button" disabled={!repository || !screenshot || isInvestigating} onClick={() => void investigateBug()}>{isInvestigating ? 'Investigator is analyzing…' : 'Investigate Bug'}</button>
        {(isAnalyzing || isInvestigating) && <section className="agent-loading" aria-live="polite" aria-label="Codex is working">
          <div className="loading-heading"><span className="spinner" aria-hidden="true" />{isInvestigating ? 'Investigator is examining the screenshot and source…' : 'Codex is examining the repository…'}</div>
          <div className="skeleton" /><div className="skeleton short" /><div className="skeleton" />
        </section>}
        {investigation && <section className="analysis-result" aria-live="polite"><h2>Investigator result</h2><p><strong>{investigation.issueType}</strong> · {Math.round(investigation.confidence * 100)}% confidence</p><p>{investigation.summary}</p><p><strong>Likely cause:</strong> {investigation.rootCause}</p><p><strong>Relevant files:</strong> {investigation.relevantFiles.join(', ')}</p></section>}
        <button className="secondary" type="button" disabled={!repository || isAnalyzing} onClick={() => void analyzeWithCodex()}>{isAnalyzing ? 'Analyzing repository…' : 'Analyze Repository with Codex'}</button>
        {analysis && <section className="analysis-result" aria-live="polite"><h2>Codex analysis</h2><pre>{analysis}</pre></section>}
        <p className="note">Codex analysis is read-only. Scanner limits itself to project metadata and common entry files.</p>
      </section>
      <footer>Shell verified {version && `· v${version}`}</footer>
    </main>
  )
}
