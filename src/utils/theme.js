/*
 * @Author: shuoshubao
 * @Date:   2022-04-16 14:35:33
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-06-06 20:04:39
 */
const themeKey = 'theme'

export const isDarkTheme = () => {
  const theme = window.localStorage.getItem(themeKey)
  return theme === 'dark'
}

export const getTheme = () => {
  if (isDarkTheme()) {
    return 'dark'
  }
  return 'light'
}

// antd 6 用 CSS-in-JS 自带样式，明暗主题由 App.jsx 的 ConfigProvider theme.algorithm 处理；
// 这里只维护 body[data-theme] 供应用自有 less（layout.less 中的暗色布局规则）使用，不再注入 antd 4 的 CDN CSS
// （antd 4 的 CSS 套在 antd 6 的 DOM 上会导致 Select 等组件样式错乱）。
export const setTheme = () => {
  if (document.body) {
    document.body.dataset.theme = getTheme()
  }
}
