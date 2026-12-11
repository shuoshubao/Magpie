/*
 * @Author: shuoshubao
 * @Date:   2022-04-07 21:05:13
 * @Last Modified by:   fangtao
 * @Last Modified time: 2023-06-27 18:16:45
 */
import { RegistryOptions } from '@/configs'
import { fetchPkg } from '@/utils'
import { rules } from '@nbfe/tools'
import { Alert, Button, Card, Form, Input, Modal, Select, Table, Typography, message } from 'antd'
import { ipcRenderer } from 'electron'
import React, { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import RemarkGfm from 'remark-gfm'
import { formatRegistry, getQueryTableColumns, getTableColumns } from './config'

const { required } = rules

const { Paragraph } = Typography

export const Index = () => {
  const [queryForm] = Form.useForm()
  const [dependenciesDataSource, setDependenciesDataSource] = useState([])
  const [queryDataSource, setQueryDataSource] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [readme, setReadme] = useState(null)
  const [searchLoading, setSearchLoading] = useState(false)
  const packageName = Form.useWatch('name', queryForm)

  const version = ipcRenderer.sendSync('execaCommandSync', 'node -v')
  const npmrc = ipcRenderer.sendSync('getNpmrc')

  const fetchDependencies = async () => {
    const dependencies = ipcRenderer.sendSync('getGlobalDependencies')
    const res = await Promise.all(
      dependencies.map(v => {
        const { name, registry } = v
        return fetchPkg({ registry, name })
      })
    )
    dependencies.forEach((v, i) => {
      v.latestVersion = res[i]['dist-tags'].latest
    })
    setDependenciesDataSource(dependencies)
  }

  useEffect(() => {
    fetchDependencies()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSearch = async () => {
    const { name, registry } = await queryForm.validateFields()
    if (!name) {
      setQueryDataSource([])
      return
    }
    setSearchLoading(true)
    try {
      const pkg = await fetchPkg({ registry, name })
      setQueryDataSource([pkg])
    } finally {
      setSearchLoading(false)
    }
  }

  return (
    <>
      <Alert
        title="请确保有 npm install --global 的权限, 如果没有权限请在命令行执行以下代码"
        description={
          <>
            <Paragraph code copyable>
              sudo chown -R $(whoami) ~/.npm
            </Paragraph>
            <Paragraph code copyable>
              sudo chown -R $(whoami) /usr/local/lib/node_modules
            </Paragraph>
          </>
        }
        type="warning"
        closable
        showIcon
        className="mb-2!"
      />
      <Card title="Node 全局配置">
        <Form layout="horizontal" initialValues={{ version, registry: formatRegistry(npmrc.registry) }}>
          <Form.Item name="version" label="version" rules={[required]}>
            <Input disabled style={{ width: 450 }} />
          </Form.Item>
          <Form.Item name="registry" label="registry" rules={[required]}>
            <Select
              options={RegistryOptions}
              style={{ width: 450 }}
              optionLabelProp="value"
              onChange={value => {
                ipcRenderer.sendSync('execaCommandSync', `npm config set registry ${value}`)
                message.success(`registry 已切换至: ${value}`)
              }}
            />
          </Form.Item>
        </Form>
      </Card>
      <Table
        rowKey="name"
        columns={getTableColumns()}
        dataSource={dependenciesDataSource}
        pagination={false}
        title={() => (
          <Button
            type="primary"
            onClick={() => {
              setModalVisible(true)
            }}
          >
            添加依赖
          </Button>
        )}
        className="mt-2!"
      />
      <Modal
        title="安装全局依赖"
        open={modalVisible}
        width="90%"
        onCancel={() => {
          setModalVisible(false)
        }}
        destroyOnHidden
        footer={null}
      >
        <Form form={queryForm} initialValues={{ registry: npmrc.registry }} onFinish={handleSearch}>
          <Form.Item name="registry">
            <Select options={RegistryOptions} optionLabelProp="value" className="w-100!" />
          </Form.Item>
          <Form.Item name="name">
            <Input placeholder="请输入 npm 包名" className="w-100!" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={searchLoading} disabled={!packageName?.trim()}>
            搜索
          </Button>
        </Form>
        <Table
          rowKey="name"
          columns={getQueryTableColumns({
            DependenciesDataSource: dependenciesDataSource,
            setModalVisible,
            handleSearch,
            queryForm,
            onReadme: setReadme
          })}
          dataSource={queryDataSource}
          pagination={false}
          className="mt-3"
        />
      </Modal>
      <Modal
        title="Readme"
        open={readme !== null}
        width="90%"
        style={{ top: 20 }}
        footer={null}
        onCancel={() => setReadme(null)}
      >
        <ReactMarkdown children={readme} remarkPlugins={[RemarkGfm]} />
      </Modal>
    </>
  )
}

Index.displayName = 'NodeJs'

export default Index
