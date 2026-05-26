import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import si from 'systeminformation'

let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(app.getAppPath(), 'dist-electron', 'preload.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    backgroundColor: '#0a0a0f', // Dark blue-black background
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#0a0a0f',
      symbolColor: '#4c8bf5',
    }
  })

  // Open DevTools for debugging
  mainWindow.webContents.openDevTools()

  // Development vs Production
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    // We will assume standard vite output dir is dist
    mainWindow.loadFile(path.join(app.getAppPath(), 'dist', 'index.html'))
  }
}

app.whenReady().then(() => {
  createWindow()

  // IPC Handlers for System Information
  ipcMain.handle('get-cpu-info', async () => await si.cpu())
  ipcMain.handle('get-ram-info', async () => {
    const mem = await si.mem()
    const memLayout = await si.memLayout()
    return { mem, memLayout }
  })
  ipcMain.handle('get-storage-info', async () => {
    const diskLayout = await si.diskLayout()
    const fsSize = await si.fsSize()
    return { diskLayout, fsSize }
  })
  ipcMain.handle('get-battery-info', async () => await si.battery())
  ipcMain.handle('get-os-info', async () => await si.osInfo())
  ipcMain.handle('get-gpu-info', async () => await si.graphics())

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
