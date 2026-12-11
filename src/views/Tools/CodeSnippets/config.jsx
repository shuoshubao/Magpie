/*
 * @Author: shuoshubao
 * @Date:   2022-04-21 14:25:58
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2023-04-11 22:43:22
 */
import { injectHighlightStyle } from '@/utils/highlight'
import { Button, Popconfirm, Space } from 'antd'
import { ipcRenderer } from 'electron'
import hljs from 'highlight.js/lib/core'
import { cloneDeep, find } from 'lodash'
import React from 'react'

const ReactHooks = `
import React, { useRef, useState, useEffect } from 'react'

const Index = () => {
  return null
}

Index.displayName = 'Demo'

export default Index
`

const ReactHooksAntd = `
import React, { useRef, useState, useEffect } from 'react'
import { Button } from 'antd'

const Index = () => {
  return <Button type="primary">Button</Button>
}

Index.displayName = 'Demo'

export default Index
`

export const BuiltInDataSource = [
  {
    title: ['React', 'Hooks'],
    language: 'javascript',
    description: 'React + Hooks',
    code: ReactHooks
  },
  {
    title: ['React', 'Hooks', 'Antd'],
    language: 'javascript',
    description: 'React + Hooks + Antd',
    code: ReactHooksAntd
  }
].map(v => {
  return {
    ...v,
    title: v.title.join('_')
  }
})

export const getDataSource = () => {
  const allCodeSnippets = ipcRenderer.sendSync('getGistStore')
  return Object.entries(allCodeSnippets).reduce((prev, [k, v]) => {
    prev.push({
      title: k,
      ...v
    })
    return prev
  }, cloneDeep(BuiltInDataSource))
}

export const PrettierParser = {
  javascript: 'babel',
  css: 'css',
  typescript: 'typescript'
}

export const getTableColumns = ({ setModalData, onViewCode }) => {
  return [
    {
      title: '标题',
      dataIndex: 'title',
      width: 200
    },
    {
      title: '语言',
      dataIndex: 'language',
      width: 100
    },
    {
      title: '描述',
      dataIndex: 'description'
    },
    {
      title: '操作',
      dataIndex: 'title',
      width: 160,
      render: (value, record) => {
        const { code, language } = record
        const isBuiltIn = find(BuiltInDataSource, { title: value })
        return (
          <Space size={4}>
            <Button
              type="link"
              size="small"
              onClick={async () => {
                const { stdout } = await ipcRenderer.invoke('getPrettierFormatCode', code, {
                  parser: PrettierParser[language],
                  semi: false, // 不要分号
                  singleQuote: true // 单引号
                })
                injectHighlightStyle('highlight.js/styles/github-dark.css')
                const { value: highlightCode } = hljs.highlight(stdout, { language })
                onViewCode(highlightCode)
              }}
            >
              查看
            </Button>
            {!isBuiltIn && (
              <Button
                type="link"
                size="small"
                onClick={() => {
                  setModalData({
                    visible: true,
                    action: 'edit',
                    data: record
                  })
                }}
              >
                编辑
              </Button>
            )}
            {!isBuiltIn && (
              <Popconfirm
                title="确定要删除吗？"
                onConfirm={async () => {
                  ipcRenderer.send('deleteGistStore', value)
                }}
              >
                <Button type="link" size="small" danger>
                  删除
                </Button>
              </Popconfirm>
            )}
          </Space>
        )
      }
    }
  ]
}
