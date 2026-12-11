const { getESLintConfig } = require('@nbfe/standard')

module.exports = getESLintConfig(['react'], {
  parserOptions: {
    babelOptions: {
      parserOpts: {
        plugins: ['jsx']
      }
    }
  },
  rules: {
    camelcase: [0],
    'import/order': [0],
    // eslint-plugin-prettier 4.x 不兼容 prettier 3，格式化交给独立的 prettier 脚本
    'prettier/prettier': [0]
  }
})
