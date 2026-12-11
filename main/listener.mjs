/*
 * @Author: shuoshubao
 * @Date:   2022-04-12 20:31:01
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-06-01 23:28:13
 * @Desc 事件监听
 */
import { ipcMain, BrowserWindow, dialog } from 'electron'
import log from 'electron-log'
import os from 'os'
import ip from 'ip'
import axios from 'axios'
import _ from 'lodash'
const { isFunction } = _
import { execaCommandSync } from './util.mjs'
import './npm.mjs'
import './path.mjs'
import './fs.mjs'
import './theme.mjs'
import './prettier.mjs'
import './image.mjs'
import './project-analysis.mjs'
import './ssh.mjs'

axios.interceptors.request.use(request => {
  log.info(
    'axios',
    request.method,
    request.url,
    request.params ? ['params', JSON.stringify(request.params, null)].join(':') : '',
    request.data ? ['data', JSON.stringify(request.data, null)].join(':') : ''
  )
  return request
})

ipcMain.on('getProcessVersions', event => {
  event.returnValue = process.versions
})

ipcMain.on('os', (event, propName) => {
  const value = os[propName]
  if (propName === 'freemem') {
    event.returnValue = os.freemem()
  }
  if (isFunction(value)) {
    event.returnValue = value()
  }
  event.returnValue = value
})

ipcMain.on('execaCommandSync', (event, command) => {
  event.returnValue = execaCommandSync(command)
})

ipcMain.on('getIp', event => {
  event.returnValue = ip.address()
})
