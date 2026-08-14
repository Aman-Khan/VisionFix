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

declare global {
  interface Window {
    visionfix: {
      app: { getInfo: () => Promise<{ name: string; version: string }> }
      repository: { select: () => Promise<RepositoryInfo | null> }
      screenshot: { select: () => Promise<Omit<ScreenshotInfo, 'width' | 'height'> | null> }
    }
  }
}

export default function App(): React.JSX.Element {
  const [version, setVersion] = useState('')
  const [repository, setRepository] = useState<RepositoryInfo | null>(null)
  const [selectionError, setSelectionError] = useState('')
  const [screenshot, setScreenshot] = useState<ScreenshotInfo | null>(null)
  const [bugDescription, setBugDescription] = useState('')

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
        <button className="primary" type="button" disabled>Investigate Bug</button>
        <p className="note">Repository details are inspected locally and read-only. Scanner limits itself to project metadata and common entry files.</p>
      </section>
      <footer>Shell verified {version && `· v${version}`}</footer>
    </main>
  )
}
