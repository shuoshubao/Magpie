/*
 * @Author: shuoshubao
 * @Date:   2022-04-07 13:47:44
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-06-06 20:20:49
 */
import { resolve } from 'path'
import { fileURLToPath } from 'url'
import { app, BrowserWindow, ipcMain, globalShortcut, session } from 'electron'
import remote from '@electron/remote/main/index.js'
import log from 'electron-log'
import { globSync } from 'glob'
import fixPath from 'fix-path'
import { isDevelopment, Chrome_Extensions_PATH, Chrome_Extensions_IDS } from './config.mjs'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

process.env['ELECTRON_DISABLE_SECURITY_WARNINGS'] = true

if (!isDevelopment) {
  fixPath()
}

app.on('ready', () => {
  log.info('ready')
  const win = new BrowserWindow({
    frame: false,
    titleBarStyle: 'hiddenInset',
    width: 1200,
    height: 600,
    webPreferences: {
      preload: resolve(__dirname, 'preload.mjs'),
      nodeIntegration: true,
      contextIsolation: false
    }
  })

  win.maximize()

  remote.initialize()
  remote.enable(win.webContents)

  if (isDevelopment) {
    win.loadURL('http://localhost:8080/')
    win.webContents.openDevTools()
  } else {
    win.loadURL(`file://${resolve(__dirname, '../dist')}/index.html`)
  }

  win.on('close', () => {
    log.silly('close')
    app.quit()
  })

  app.on('activate', () => {
    if (!win.isVisible()) {
      win.show()
    }
  })

  app.on('browser-window-focus', () => {
    import('./shortcut.mjs')
    // log.info('browser-window-focus')
  })

  app.on('browser-window-blur', () => {
    // log.warn('browser-window-blur')
    globalShortcut.unregisterAll()
  })

  ipcMain.on('show', () => {
    win.show()
    win.focus()
  })

  import('../server/index.mjs')
})

app
  .whenReady()
  .then(async () => {
    if (isDevelopment) {
      const versions = globSync(`${Chrome_Extensions_PATH}/${Chrome_Extensions_IDS.ReactDevTools}/*`)
      const latestVersion = versions[0]
      if (latestVersion) {
        // await session.defaultSession.loadExtension(latestVersion)
      }
    }
  })
  .finally(() => {
    return import('./menu.mjs')
  })

app.on('will-quit', () => {
  log.silly('will-quit')
  globalShortcut.unregisterAll()
})

import './listener.mjs'
