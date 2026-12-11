// 渲染进程通过 nodeIntegration 使用 Electron 内置模块。
// 用 globalThis.require 避免打包器静态改写 require 调用。
const electron = globalThis.require('electron')

export const ipcRenderer = electron.ipcRenderer
export const shell = electron.shell
export const clipboard = electron.clipboard
export const nativeImage = electron.nativeImage
