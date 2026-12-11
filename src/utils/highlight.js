/*
 * @Author: shuoshubao
 * @Date:   2022-04-21 16:40:29
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-04-21 16:45:37
 */
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import json from 'highlight.js/lib/languages/json'
import css from 'highlight.js/lib/languages/css'
import less from 'highlight.js/lib/languages/less'
import scss from 'highlight.js/lib/languages/scss'
import shell from 'highlight.js/lib/languages/shell'
import bash from 'highlight.js/lib/languages/bash'
import plaintext from 'highlight.js/lib/languages/plaintext'

hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('json', json)
hljs.registerLanguage('css', css)
hljs.registerLanguage('less', less)
hljs.registerLanguage('scss', scss)
hljs.registerLanguage('shell', shell)
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('plaintext', plaintext)

// 构建期把 highlight.js 所有主题的 CSS 以内联文本打包进来（Vite ?raw），
// 不再依赖 copy-npm 脚本把 CSS 拷到 public/npm、也不再走 IPC 读文件。
// key 形如 'highlight.js/styles/github.css'，与调用方传入的 theme 值一致。
const themeStyleModules = import.meta.glob('../../node_modules/highlight.js/styles/*.css', {
  query: '?raw',
  import: 'default',
  eager: true
})
// 归一化 key 为 'highlight.js/styles/xxx.css'，与调用方传入的 theme 值一致
const themeStyles = Object.fromEntries(
  Object.entries(themeStyleModules).map(([key, value]) => [`highlight.js/styles/${key.split('/').pop()}`, value])
)

// 注入 highlight.js 的主题样式
export const injectHighlightStyle = theme => {
  const cssText = themeStyles[theme] || ''
  const oldThemeNode = document.querySelector('style[data-highlight-theme="true"]')
  if (oldThemeNode) {
    oldThemeNode.innerHTML = cssText
  } else {
    const styleNode = document.createElement('style')
    styleNode.setAttribute('data-highlight-theme', true)
    styleNode.innerHTML = cssText
    document.head.appendChild(styleNode)
  }
}
