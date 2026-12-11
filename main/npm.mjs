/*
 * @Author: shuoshubao
 * @Date:   2022-04-14 13:09:24
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-06-06 18:34:20
 */
import { ipcMain } from 'electron'
import { readFileSync } from 'fs'
import fse from 'fs-extra'
const { readJsonSync, ensureFileSync } = fse
import { resolve } from 'path'
import { globSync } from 'glob'
import ini from 'ini'
import _ from 'lodash'
const { flatten } = _
import { execaCommandSync } from './util.mjs'
import { NPMRC_PATH } from './config.mjs'

// 去掉尾部的 /
const formatRegistry = (registry = '') => {
  if (registry.endsWith('/')) {
    return registry.slice(0, -1)
  }
  return registry
}

ipcMain.on('getNpmrc', event => {
  ensureFileSync(NPMRC_PATH)
  event.returnValue = ini.parse(readFileSync(NPMRC_PATH).toString() || '{}')
})

ipcMain.on('getGlobalDependencies', event => {
  const npmrc = ini.parse(readFileSync(NPMRC_PATH).toString() || '{}')
  const prefix = execaCommandSync('npm config get prefix')

  const globOptions = {
    cwd: prefix,
    ignore: ['**/npm']
  }

  const dependencies = flatten([
    globSync('lib/node_modules/!(@)*', globOptions),
    globSync('lib/node_modules/@*/*', globOptions)
  ]).map(v => {
    const pkg = readJsonSync(resolve(prefix, v, 'package.json'))
    const resolved = pkg._resolved
    const registry = resolved ? resolved.slice(0, resolved.indexOf('/', 10)) : npmrc.registry
    return {
      name: pkg.name,
      version: pkg.version,
      resolved,
      registry: formatRegistry(registry)
    }
  })

  event.returnValue = dependencies
})
