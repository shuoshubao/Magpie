/*
 * @Author: shuoshubao
 * @Date:   2022-04-22 18:26:29
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-04-27 16:48:58
 */
import { repositoryUrlStringify } from '@/utils'
import FolderOpenOutlined from '@ant-design/icons/FolderOpenOutlined'
import { Button, Popconfirm, Space, Typography } from 'antd'
import { ipcRenderer, shell } from 'electron'
import { last, remove } from 'lodash'
import React from 'react'

const { Link } = Typography

export const getTableColumns = ({ onDeleted } = {}) => {
  return [
    {
      title: '项目名',
      dataIndex: 'path',
      width: 150,
      render: value => {
        const shortName = last(value.split('/'))
        return (
          <Space>
            <span>{shortName}</span>
            <FolderOpenOutlined
              onClick={() => {
                shell.showItemInFolder(value)
              }}
            />
          </Space>
        )
      }
    },
    {
      title: 'name',
      dataIndex: ['pkg', 'name'],
      width: 150
    },
    {
      title: '描述',
      dataIndex: ['pkg', 'description'],
      width: 150
    },
    {
      title: '项目地址',
      dataIndex: ['pkg', 'repository', 'url'],
      width: 150,
      render: value => {
        const url = repositoryUrlStringify(value)
        if (!url) {
          return '--'
        }
        return (
          <Link
            onClick={() => {
              shell.openExternal(url)
            }}
          >
            {url}
          </Link>
        )
      }
    },
    {
      title: '操作',
      dataIndex: 'path',
      width: 65,
      render: value => (
        <Popconfirm
          title="确定要删除吗？"
          onConfirm={() => {
            const projects = ipcRenderer.sendSync('getStore', 'projects')
            remove(projects, v => v === value)
            ipcRenderer.send('setStore', 'projects', projects)
            onDeleted?.()
          }}
        >
          <Button type="link" size="small" danger>
            删除
          </Button>
        </Popconfirm>
      )
    }
  ]
}
