import { contextBridge, ipcRenderer } from 'electron'

const api = {
  app: {
    getInfo: (): Promise<{ name: string; version: string }> => ipcRenderer.invoke('app:get-info')
  },
  repository: {
    select: (): Promise<{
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
    } | null> => ipcRenderer.invoke('repository:select')
  },
  screenshot: {
    select: (): Promise<{ filename: string; mimeType: string; dataUrl: string } | null> => ipcRenderer.invoke('screenshot:select')
  },
  codex: {
    analyzeRepository: (repository: unknown): Promise<{ response: string; usage: { inputTokens: number; outputTokens: number } | null }> => ipcRenderer.invoke('codex:analyze-repository', repository)
  },
  investigator: {
    run: (repository: unknown, description: string): Promise<unknown> => ipcRenderer.invoke('investigator:run', repository, description)
  }
}

contextBridge.exposeInMainWorld('visionfix', api)
