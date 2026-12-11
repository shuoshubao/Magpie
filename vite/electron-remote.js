// 主进程已调用 remote.initialize()，渲染进程直接取用即可。
// 用 globalThis.require 避免打包器静态改写 require 调用。
const remote = globalThis.require('@electron/remote')

export const dialog = remote.dialog
export const BrowserWindow = remote.BrowserWindow
