import { useEffect, useState } from 'react'

type RepositoryInfo = {
  path: string
  isGitRepository: boolean
  branch: string | null
  status: string[]
}

declare global {
  interface Window {
    visionfix: {
      app: { getInfo: () => Promise<{ name: string; version: string }> }
      repository: { select: () => Promise<RepositoryInfo | null> }
    }
  }
}

export default function App(): React.JSX.Element {
  const [version, setVersion] = useState('')
  const [repository, setRepository] = useState<RepositoryInfo | null>(null)
  const [selectionError, setSelectionError] = useState('')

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
          </>}
          <div><dt>Screenshot</dt><dd>No screenshot selected</dd></div>
        </dl>
        {selectionError && <p className="error" role="alert">{selectionError}</p>}
        <label htmlFor="bug-description">Bug Description <span>(optional)</span></label>
        <textarea id="bug-description" placeholder="Describe the visual or functional problem…" disabled />
        <button className="primary" type="button" disabled>Investigate Bug</button>
        <p className="note">Repository details are inspected locally and read-only.</p>
      </section>
      <footer>Shell verified {version && `· v${version}`}</footer>
    </main>
  )
}
