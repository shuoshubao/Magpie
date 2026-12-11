/*
 * @Author: shuoshubao
 * @Date:   2022-04-24 17:54:38
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-04-26 17:48:55
 */
import { ipcMain } from 'electron'
import fs from 'fs'
import fse from 'fs-extra'

ipcMain.on('fs', (event, fsFuncName, ...args) => {
  const res = fs[fsFuncName](...args)
  // readFileSync 返回 Buffer，跨 IPC 会被结构化克隆成 Uint8Array（无 utf8 toString），
  // 调用方都按字符串用，这里统一转成字符串
  event.returnValue = fsFuncName === 'readFileSync' ? res.toString() : res
})

ipcMain.on('fse', (event, fsFuncName, ...args) => {
  const res = fse[fsFuncName](...args)
  event.returnValue = res
})
