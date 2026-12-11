/*
 * @Author: shuoshubao
 * @Date:   2022-04-24 17:55:38
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-05-12 20:40:50
 */
import { ipcMain } from 'electron'
import { readFileSync, writeFileSync, statSync, existsSync } from 'fs'
import fse from 'fs-extra'
const { ensureDir, ensureFileSync, readJsonSync, writeJsonSync } = fse
import { basename, extname, resolve } from 'path'
import { globSync } from 'glob'
import { ESLint } from 'eslint'
import { runJscpd } from 'jscpd'
import { ESLINT_REPORT_DIR, JSCPD_REPORT_DIR } from './config.mjs'

const getProjectFiles = (fullPath, extensions = []) => {
  const gitignore = readFileSync(resolve(fullPath, '.gitignore'))
    .toString()
    .split('\n')
    .filter(Boolean)
    .filter(v => !v.includes('#'))
    .map(v => {
      return ['**', v, '**'].join('/')
    })

  return globSync(`**/*.{${extensions.join(',')}}`, {
    cwd: fullPath,
    ignore: [...gitignore, '**/package-lock.json', '**/mock/**', '**/node_modules/**'],
    nodir: true
  })
}

ipcMain.handle('getProjectAnalysis', (event, fullPath) => {
  const files = getProjectFiles(fullPath, [
    'js',
    'jsx',
    'ts',
    'tsx',
    'vue',
    'css',
    'less',
    'scss',
    'png',
    'jpg',
    'jpeg'
  ])
  return files.map(v => {
    const filePath = resolve(fullPath, v)
    const content = readFileSync(filePath).toString()
    const { size } = statSync(filePath)
    const { length: count } = content
    const { length: lines } = content.split('\n')
    const ext = extname(filePath)
    return {
      filePath: v,
      ext,
      count,
      lines,
      size
    }
  })
})

ipcMain.handle('getEslintResults', async (event, fullPath) => {
  const files = getProjectFiles(fullPath, ['js', 'jsx', 'ts', 'tsx'])

  const eslint = new ESLint({
    cwd: fullPath,
    resolvePluginsRelativeTo: '.'
  })

  try {
    const results = await eslint.lintFiles(
      files.map(v => {
        return resolve(fullPath, v)
      })
    )

    const rulesMeta = eslint.getRulesMetaForResults(results)

    const formatter = await eslint.loadFormatter('html')
    const html = formatter.format(results)

    const time = Date.now()

    const EslintReportDir = resolve(ESLINT_REPORT_DIR, basename(fullPath))

    const htmlPath = `${[EslintReportDir, time].join('/')}.html`
    const jsonPath = `${[EslintReportDir, time].join('/')}.json`

    const data = { results, rulesMeta, EslintReportFilePath: htmlPath }

    ensureFileSync(htmlPath)
    writeFileSync(htmlPath, html.replaceAll('../', '').replaceAll(fullPath, ''))
    ensureFileSync(jsonPath)
    writeJsonSync(jsonPath, data)

    return data
  } catch (e) {
    return {
      errMsg: e.message
    }
  }
})

ipcMain.handle('getJscpdReport', async (event, fullPath) => {
  const JscpdReportDir = resolve(JSCPD_REPORT_DIR, basename(fullPath))
  const src = existsSync(resolve(fullPath, 'src')) ? resolve(fullPath, 'src') : resolve(fullPath, 'client/src')
  ensureDir(JscpdReportDir)
  try {
    runJscpd([
      src,
      '-o',
      JscpdReportDir,
      '-a',
      '-r',
      'json',
      '-s',
      '-f',
      'javascript,typescript,jsx,tsx,css,less,scss,markup'
    ])
    const time = Date.now()
    const content = readFileSync(resolve(JscpdReportDir, 'jscpd-report.json'))
      .toString()
      .replaceAll(fullPath + '/', '')
    writeFileSync(resolve(JscpdReportDir, `${time}.json`), content)
    return JSON.parse(content)
  } catch (e) {
    return {
      errMsg: e.message
    }
  }
})
