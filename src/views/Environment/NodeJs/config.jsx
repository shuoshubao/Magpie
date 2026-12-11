/*
 * @Author: shuoshubao
 * @Date:   2022-04-12 14:33:27
 * @Last Modified by:   fangtao
 * @Last Modified time: 2023-06-27 18:15:17
 */
import { sleep } from '@nbfe/tools'
import { Button, Popconfirm, Space, Typography } from 'antd'
import { ipcRenderer } from 'electron'
import { map } from 'lodash'
import React from 'react'

const { Text } = Typography

// 去掉尾部的 /
export const formatRegistry = (registry = '') => {
  if (registry.endsWith('/')) {
    return registry.slice(0, -1)
  }
  return registry
}

export const getTableColumns = () => {
  return [
    {
      title: 'name',
      dataIndex: 'name'
    },
    {
      title: '当前版本',
      dataIndex: 'version'
    },
    {
      title: '最新版本',
      dataIndex: 'latestVersion'
    },
    {
      title: '操作',
      width: 110,
      render: (value, record) => {
        const { name, version, loading, latestVersion } = record
        return (
          <Space size={4}>
            {!loading && (
              <Popconfirm
                title={
                  <span>
                    <span>确定要升级</span>
                    <Text type="success" style={{ margin: '0 5px' }}>
                      {name}
                    </Text>
                    <span>吗？</span>
                  </span>
                }
                onConfirm={async () => {
                  ipcRenderer.send('execaCommandSync', `npm i -g ${name}`)
                  await sleep(2)
                }}
              >
                <Button type="link" size="small" disabled={latestVersion === version}>
                  升级
                </Button>
              </Popconfirm>
            )}
            <Popconfirm
              title={
                <span>
                  <span>确定要卸载</span>
                  <Text type="danger" style={{ margin: '0 5px' }}>
                    {name}
                  </Text>
                  <span>吗？</span>
                </span>
              }
              onConfirm={async () => {
                ipcRenderer.send('execaCommandSync', `npm un -g ${name}`)
                await sleep(2)
              }}
            >
              <Button type="link" size="small" danger>
                卸载
              </Button>
            </Popconfirm>
          </Space>
        )
      }
    }
  ]
}

export const getQueryTableColumns = ({
  DependenciesDataSource,
  setModalVisible,
  handleSearch,
  queryForm,
  onReadme
}) => {
  return [
    {
      title: 'name',
      dataIndex: 'name',
      render: value => <Text type="success">{value}</Text>
    },
    {
      title: '版本号',
      dataIndex: ['dist-tags', 'latest'],
      width: 80
    },
    {
      title: '描述',
      dataIndex: 'description'
    },
    {
      title: '主页',
      dataIndex: 'homepage'
    },
    {
      title: '作者',
      dataIndex: 'maintainers',
      width: 100,
      render: value => {
        const list = map(value, 'name')
        return list.length ? list.map((v, i) => <div key={i}>{v}</div>) : '--'
      }
    },
    {
      title: '操作',
      width: 150,
      render: (value, record) => {
        const { name, readme } = record
        const installed = DependenciesDataSource.some(v => {
          return v.name === name
        })
        return (
          <Space size={4}>
            <Button type="link" size="small" onClick={() => onReadme(readme)}>
              查看Readme
            </Button>
            <Popconfirm
              title={
                <span>
                  <span>确定要安装</span>
                  <Text type="success" style={{ margin: '0 5px' }}>
                    {name}
                  </Text>
                  <span>吗？</span>
                </span>
              }
              disabled={installed}
              onConfirm={async () => {
                const { registry } = await queryForm.validateFields()
                ipcRenderer.send('execaCommandSync', `npm i -g ${name} --registry=${registry}`)
                await sleep(2)
                setModalVisible(false)
                handleSearch()
              }}
            >
              <Button type="link" size="small" disabled={installed}>
                安装
              </Button>
            </Popconfirm>
          </Space>
        )
      }
    }
  ]
}
