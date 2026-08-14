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
    } | null> => ipcRenderer.invoke('repository:select')
  }
}

contextBridge.exposeInMainWorld('visionfix', api)
