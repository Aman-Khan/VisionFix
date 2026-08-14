import { app, BrowserWindow, dialog, ipcMain } from 'electron'
import { is } from '@electron-toolkit/utils'
import { join } from 'node:path'
import { inspectRepository } from './services/repository'
import { loadScreenshot } from './services/screenshot'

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
    return loadScreenshot(result.filePaths[0])
  })
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
