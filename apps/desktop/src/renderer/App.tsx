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
type TestPlan = { testRecommended: boolean; testFile: string | null; testCommand: string | null; reproduction: string; rationale: string }

declare global {
  interface Window {
    visionfix: {
      app: { getInfo: () => Promise<{ name: string; version: string }> }
      repository: { select: () => Promise<RepositoryInfo | null> }
      screenshot: { select: () => Promise<Omit<ScreenshotInfo, 'width' | 'height'> | null> }
      codex: { analyzeRepository: (repository: RepositoryInfo) => Promise<{ response: string; usage: { inputTokens: number; outputTokens: number } | null }> }
      investigator: { run: (repository: RepositoryInfo, description: string) => Promise<InvestigationResult> }
      tester: { plan: (repository: RepositoryInfo, finding: InvestigationResult) => Promise<TestPlan>; createRegressionTest: (repository: RepositoryInfo, finding: InvestigationResult) => Promise<{ summary: string }> }
      fixer: { apply: (repository: RepositoryInfo, finding: InvestigationResult) => Promise<{ summary: string }> }
      verifier: { run: (repository: RepositoryInfo) => Promise<{ testsPassed: boolean; buildPassed: boolean; summary: string }> }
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
  const [testPlan, setTestPlan] = useState<TestPlan | null>(null)
  const [testResult, setTestResult] = useState('')
  const [isCreatingTest, setIsCreatingTest] = useState(false)
  const [fixResult, setFixResult] = useState('')
  const [isFixing, setIsFixing] = useState(false)
  const [verification, setVerification] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)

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
  const planTest = async (): Promise<void> => { if (repository && investigation) setTestPlan(await window.visionfix.tester.plan(repository, investigation)) }
  const createTest = async (): Promise<void> => {
    if (!repository || !investigation || !window.confirm('Create a regression test in the selected repository and run its existing test command?')) return
    setIsCreatingTest(true); setSelectionError('')
    try { setTestResult((await window.visionfix.tester.createRegressionTest(repository, investigation)).summary) }
    catch (error) { setSelectionError(error instanceof Error ? error.message : 'Test creation failed.') }
    finally { setIsCreatingTest(false) }
  }
  const fixBug = async (): Promise<void> => {
    if (!repository || !investigation || !window.confirm('Apply the smallest fix in the selected repository and run its tests?')) return
    setIsFixing(true); setSelectionError('')
    try { setFixResult((await window.visionfix.fixer.apply(repository, investigation)).summary) }
    catch (error) { setSelectionError(error instanceof Error ? error.message : 'Fix failed.') }
    finally { setIsFixing(false) }
  }
  const verifyFix = async (): Promise<void> => { if (!repository) return; setIsVerifying(true); try { setVerification((await window.visionfix.verifier.run(repository)).summary) } finally { setIsVerifying(false) } }

  return (
    <main className="dashboard">
      <section className="hero">
        <p className="eyebrow">LOCAL DEVELOPER TOOL</p>
        <h1>VisionFix</h1>
        <p className="subtitle">Visual Debugging &amp; Development Assistant</p>
      </section>

      <section className="card" aria-label="Bug investigation setup">
        <ol className="workflow" aria-label="VisionFix workflow">
          {['Project', 'Screenshot', 'Investigate', 'Test plan', 'Fix', 'Verify'].map((step, index) => {
            const complete = index === 0 ? Boolean(repository) : index === 1 ? Boolean(screenshot) : index === 2 ? Boolean(investigation) : index === 3 ? Boolean(testPlan) : index === 4 ? Boolean(fixResult) : index === 5 ? Boolean(verification) : false
            const active = !complete && ((index === 0 && !repository) || (index === 1 && repository && !screenshot) || (index === 2 && screenshot && !investigation) || (index === 3 && investigation && !testPlan) || (index === 4 && testResult && !fixResult) || (index === 5 && fixResult))
            return <li key={step} className={complete ? 'complete' : active ? 'active' : ''}><span>{complete ? '✓' : index + 1}</span><small>{step}</small></li>
          })}
        </ol>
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
        {isInvestigating && <Loading message="Investigator is examining the screenshot and source…" />}
        {investigation && <section className="analysis-result investigation-result" aria-live="polite"><header><div><p className="result-label">INVESTIGATOR</p><h2>{investigation.issueType.replaceAll('_', ' ')}</h2></div><span className="confidence">{Math.round(investigation.confidence * 100)}% confidence</span></header><p className="result-summary">{investigation.summary}</p><div className="result-detail"><span>Likely cause</span><p>{investigation.rootCause}</p></div><div className="result-detail"><span>Relevant files</span><p>{investigation.relevantFiles.join(', ')}</p></div></section>}
        {investigation && <button className="secondary" type="button" onClick={() => void planTest()}>Ask Test Agent for a test plan</button>}
        {testPlan && <section className="analysis-result"><p className="result-label">TEST AGENT</p><p className="result-summary">{testPlan.rationale}</p><div className="result-detail"><span>Suggested command</span><p>{testPlan.testCommand ?? 'No test command detected'}</p></div>{testPlan.testRecommended && <button className="secondary" disabled={isCreatingTest} onClick={() => void createTest()}>{isCreatingTest ? 'Creating regression test…' : 'Create regression test'}</button>}{isCreatingTest && <Loading message="Test Agent is creating and running the regression test…" />}</section>}
        {testResult && <section className="analysis-result"><p className="result-label">TEST RESULT</p><pre>{testResult}</pre></section>}
        {testResult && <button className="primary" disabled={isFixing} onClick={() => void fixBug()}>{isFixing ? 'Fixing bug…' : 'Apply Fix with Fix Agent'}</button>}
        {isFixing && <Loading message="Fix Agent is applying and testing the smallest fix…" />}
        {fixResult && <section className="analysis-result"><p className="result-label">FIX AGENT RESULT</p><pre>{fixResult}</pre></section>}
        {fixResult && <button className="primary" disabled={isVerifying} onClick={() => void verifyFix()}>{isVerifying ? 'Verifying fix…' : 'Verify Fix'}</button>}
        {isVerifying && <Loading message="Verifier is running tests and build checks…" />}
        {verification && <section className="analysis-result"><p className="result-label">VERIFICATION</p><p className="result-summary">{verification}</p></section>}
        <button className="secondary" type="button" disabled={!repository || isAnalyzing} onClick={() => void analyzeWithCodex()}>{isAnalyzing ? 'Analyzing repository…' : 'Analyze Repository with Codex'}</button>
        {isAnalyzing && <Loading message="Codex is examining the repository…" />}
        {analysis && <section className="analysis-result codex-result" aria-live="polite"><p className="result-label">CODEX REPOSITORY ANALYSIS</p><pre>{analysis}</pre></section>}
        <p className="note">Codex analysis is read-only. Scanner limits itself to project metadata and common entry files.</p>
      </section>
      <footer>Shell verified {version && `· v${version}`}</footer>
    </main>
  )
}

function Loading({ message }: { message: string }): React.JSX.Element {
  return <section className="agent-loading" aria-live="polite"><div className="loading-heading"><span className="spinner" aria-hidden="true" />{message}</div><div className="skeleton" /><div className="skeleton short" /><div className="skeleton" /></section>
}
