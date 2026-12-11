# Magpie 项目约定

## 样式 / Tailwind
- 给 antd Card 组件加 Tailwind 的 margin class 时必须加 `!` 后缀（如 `mb-[10px]!`）强制覆盖，因为 Card 组件自身带 margin 样式，普通 class 优先级不够不生效。
