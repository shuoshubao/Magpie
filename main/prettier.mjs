/*
 * @Author: shuoshubao
 * @Date:   2022-04-18 15:28:26
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-04-27 16:48:26
 */
import { ipcMain } from 'electron'
import prettier from 'prettier'

ipcMain.handle('getPrettierFormatCode', async (event, source, options) => {
  try {
    const stdout = await prettier.format(source, options)
    return {
      stderr: '',
      stdout
    }
  } catch (e) {
    return {
      stderr: e.message,
      stdout: ''
    }
  }
})
