/*
 * @Author: shuoshubao
 * @Date:   2021-07-05 16:14:26
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-08-22 16:37:07
 */

import { RouterConfig } from '@/routers'
import { checkShoulduHideSidebar, getPathname, getTheme } from '@/utils'
import { Menu } from 'antd'
import { ipcRenderer } from 'electron'
import { map } from 'lodash'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

// eslint-disable-next-line sonarjs/cognitive-complexity
const Index = () => {
  const collapsed = JSON.parse(window.localStorage.getItem('sider-collapsed')) || false

  const [theme, setTheme] = useState(getTheme())
  const [selectedKeys, setSelectedKeys] = useState(getPathname())

  const filterRouterConfig = RouterConfig.filter(v => {
    return !!v.name
  })

  useEffect(() => {
    ipcRenderer.on('theme-updated', () => {
      setTheme(getTheme())
    })
  }, [setTheme])

  const menuItems = filterRouterConfig
    .filter(v => !v.hideNav)
    .map(v => {
      const { icon = null, children = [] } = v
      if (children.length === 0) {
        return {
          key: v.path,
          icon,
          label: <Link to={v.path}>{v.name}</Link>
        }
      }
      return {
        key: v.name,
        icon,
        label: v.name,
        children: children
          .filter(v2 => !v2.hideNav)
          .map(v2 => {
            const { path, name } = v2
            return {
              key: path,
              label: <Link to={path}>{name}</Link>
            }
          })
      }
    })

  if (menuItems.length === 0) {
    return null
  }

  return (
    <Menu
      theme={theme}
      mode="inline"
      selectedKeys={[selectedKeys]}
      defaultOpenKeys={collapsed ? [] : map(filterRouterConfig, 'name')}
      onClick={({ key }) => {
        setSelectedKeys(key)
        const { hash } = window.location
        const hashPath = hash.slice(0, hash.includes('?') ? hash.indexOf('?') : Infinity)
        if (!checkShoulduHideSidebar()) {
          window.localStorage.setItem('path', hashPath)
        }
      }}
      style={{ overflow: 'scroll', height: 'calc(100% - 147px)' }}
      items={menuItems}
    />
  )
}

Index.displayName = 'SideMenu'

export default Index
