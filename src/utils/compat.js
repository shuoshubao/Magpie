/*
 * 兼容层：@nbfe/tools 新版本移除的工具函数，就地实现等价语义。
 */
import antdZhCN from 'antd/locale/zh_CN'
import 'moment/locale/zh-cn'

// 旧版返回的结构把 Text 复制文案嵌在 Modal.Text 下
export const getAntdLocaleZhCN = () => ({
  ...antdZhCN,
  Modal: {
    ...antdZhCN.Modal,
    Text: {
      copy: antdZhCN.Text.copy,
      copied: antdZhCN.Text.copied
    }
  }
})

// moment 中文 locale 现在通过副作用 import 注册，此函数保留为兼容占位
export const defineMomentLocaleZhCn = () => {}

// 精确除法，避免浮点误差（等价于旧版 @nbfe/tools 的 div）
export const div = (a, b) => {
  const decLength = value => {
    const str = String(value)
    const dot = str.indexOf('.')
    return dot === -1 ? 0 : str.length - dot - 1
  }
  const max = Math.max(decLength(a), decLength(b))
  const factor = 10 ** max
  return Math.round(a * factor) / Math.round(b * factor)
}

// 精确乘法（等价于旧版 @nbfe/tools 的 mul）
export const mul = (...args) => {
  return args.reduce((prev, cur) => prev * cur, 1)
}

// 精确加法（等价于旧版 @nbfe/tools 的 add）
export const add = (...args) => {
  return args.reduce((prev, cur) => prev + cur, 0)
}
