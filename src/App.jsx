import '@/assets/styles/tailwind.css'
import '@/assets/styles/index.less'
import Layout from '@/components/Layout'
import '@/utils/monitor'
import { defineMomentLocaleZhCn, getAntdLocaleZhCN } from '@/utils/compat'
import { getTheme } from '@/utils/theme'
import { ConfigProvider, Skeleton, theme as antdTheme } from 'antd'
import { ipcRenderer } from 'electron'
import moment from 'moment'
import React, { Suspense, useEffect, useState } from 'react'

defineMomentLocaleZhCn(moment)

moment.updateLocale('zh-cn', {
  week: {
    dow: 1
  }
})

export default () => {
  const [theme, setTheme] = useState(getTheme())

  useEffect(() => {
    ipcRenderer.on('theme-updated', () => setTheme(getTheme()))
  }, [])

  return (
    <Suspense fallback={<Skeleton active />}>
      <ConfigProvider
        locale={getAntdLocaleZhCN()}
        theme={{
          token: { colorPrimary: '#722ed1', colorLink: '#722ed1' },
          algorithm: theme === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm
        }}
      >
        <Layout />
      </ConfigProvider>
    </Suspense>
  )
}
