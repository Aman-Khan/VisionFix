import { app, BrowserWindow, dialog, ipcMain } from 'electron'
import { is } from '@electron-toolkit/utils'
import { join } from 'node:path'
import { inspectRepository } from './services/repository'
import { loadScreenshot } from './services/screenshot'
import { analyzeRepository } from './services/codex'
import { investigate } from './services/investigator'
import { buildTestPlan, createRegressionTest } from './services/test-agent'
import { applyFix } from './services/fixer'
import { verify } from './services/verifier'

let selectedScreenshotPath: string | null = null

const createWindow = (): void => {
  const window = new BrowserWindow({
    width: 1080,
    height: 760,
    minWidth: 840,
    minHeight: 620,
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  })

  window.on('ready-to-show', () => window.show())
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))

  if (is.dev && process.env.ELECTRON_RENDERER_URL) {
    void window.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    void window.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  ipcMain.handle('app:get-info', () => ({ name: 'VisionFix', version: app.getVersion() }))
  ipcMain.handle('repository:select', async () => {
    const result = await dialog.showOpenDialog({
      title: 'Select a local repository',
      properties: ['openDirectory', 'createDirectory']
    })
    if (result.canceled || !result.filePaths[0]) return null
    return inspectRepository(result.filePaths[0])
  })
  ipcMain.handle('screenshot:select', async () => {
    const result = await dialog.showOpenDialog({
      title: 'Select a bug screenshot',
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }]
    })
    if (result.canceled || !result.filePaths[0]) return null
    selectedScreenshotPath = result.filePaths[0]
    return loadScreenshot(selectedScreenshotPath)
  })
  ipcMain.handle('codex:analyze-repository', async (_event, repository) => {
    if (!repository || typeof repository.path !== 'string' || !repository.project) throw new Error('Select a repository before starting Codex analysis.')
    return analyzeRepository(repository.path, repository.project)
  })
  ipcMain.handle('investigator:run', async (_event, repository, description) => {
    if (!repository || typeof repository.path !== 'string' || !repository.project) throw new Error('Select a repository before investigating.')
    if (!selectedScreenshotPath) throw new Error('Select a screenshot before investigating.')
    return investigate(repository.path, repository.project, selectedScreenshotPath, typeof description === 'string' ? description : '')
  })
  ipcMain.handle('tester:plan', async (_event, repository, finding) => {
    if (!repository?.project || !finding) throw new Error('Run the Investigator before requesting a test plan.')
    return buildTestPlan(repository.project, finding)
  })
  ipcMain.handle('tester:create-regression-test', async (_event, repository, finding) => {
    if (!repository?.path || !finding) throw new Error('A repository and Investigator result are required.')
    return createRegressionTest(repository.path, finding)
  })
  ipcMain.handle('fixer:apply', async (_event, repository, finding) => {
    if (!repository?.path || !finding) throw new Error('A repository and Investigator result are required.')
    return applyFix(repository.path, finding)
  })
  ipcMain.handle('verifier:run', async (_event, repository) => {
    if (!repository?.path || !repository?.project) throw new Error('Select a repository before verification.')
    return verify(repository.path, repository.project)
  })
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
