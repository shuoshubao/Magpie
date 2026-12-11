/*
 * @Author: shuoshubao
 * @Date:   2021-07-05 16:14:26
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-06-27 23:07:14
 */
import CoffeeOutlined from '@ant-design/icons/CoffeeOutlined'
import { Button, Card, Descriptions, Modal, Result, Typography } from 'antd'
import { ipcRenderer } from 'electron'
import { filesize } from 'filesize'
import React, { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import RemarkGfm from 'remark-gfm'

const { Text, Title } = Typography

// 首页
const Index = () => {
  const [username, setUsername] = useState()
  const [BaseinfoDataSource, setBaseinfoDataSource] = useState({})
  const [ElectronDataSource, setElectronDataSource] = useState({})
  const [changelog, setChangelog] = useState(null)

  const { APP_NAME, CHANGELOG_APTH } = ipcRenderer.sendSync('getMainConfig')

  useEffect(() => {
    const userInfo = ipcRenderer.sendSync('os', 'userInfo')
    const cpus = ipcRenderer.sendSync('os', 'cpus')
    const freemem = ipcRenderer.sendSync('os', 'freemem')
    const name = ipcRenderer.sendSync('execaCommandSync', 'git config --global user.name')
    const email = ipcRenderer.sendSync('execaCommandSync', 'git config --global user.email')
    const nodeVersion = ipcRenderer.sendSync('execaCommandSync', 'node -v')
    setUsername(userInfo.username)
    setBaseinfoDataSource({
      cpus: cpus.length,
      freemem,
      ip: ipcRenderer.sendSync('getIp'),
      name,
      email,
      nodeVersion
    })
    setElectronDataSource(ipcRenderer.sendSync('getProcessVersions'))
  }, [setUsername, setBaseinfoDataSource, setElectronDataSource])

  const handleOpenChangeLog = () => {
    setChangelog(ipcRenderer.sendSync('fs', 'readFileSync', CHANGELOG_APTH))
  }

  if (!username) {
    return null
  }

  const helloText = ['你好, ', username, '!'].join('')

  return (
    <>
      <Card
        style={{ padding: '10px 0' }}
        title={
          <Title level={2} type="success">
            <CoffeeOutlined />
            <span style={{ marginLeft: 10 }}>{APP_NAME}</span>
          </Title>
        }
        extra={
          <Button type="link" onClick={handleOpenChangeLog}>
            更新日志
          </Button>
        }
      >
        <Title level={4}>{helloText}</Title>
      </Card>
      <Descriptions title="基本信息" style={{ padding: 10, marginTop: 10 }}>
        <Descriptions.Item label="CPU">{BaseinfoDataSource.cpus ?? '--'}</Descriptions.Item>
        <Descriptions.Item label="freemem">{filesize(BaseinfoDataSource.freemem || 0)}</Descriptions.Item>
        <Descriptions.Item label="IP">{BaseinfoDataSource.ip ?? '--'}</Descriptions.Item>
        <Descriptions.Item label="姓名">{BaseinfoDataSource.name ?? '--'}</Descriptions.Item>
        <Descriptions.Item label="邮箱" span={2}>
          {BaseinfoDataSource.email ?? '--'}
        </Descriptions.Item>
        <Descriptions.Item label="Node 版本">{BaseinfoDataSource.node_version ?? '--'}</Descriptions.Item>
        <Descriptions.Item label="Npm 版本">{BaseinfoDataSource.nodeVersion ?? '--'}</Descriptions.Item>
      </Descriptions>
      <Descriptions title="Electron" style={{ padding: 10, marginTop: 10 }}>
        <Descriptions.Item label="Electron">{ElectronDataSource.electron ?? '--'}</Descriptions.Item>
        <Descriptions.Item label="Chromium">{ElectronDataSource.chrome ?? '--'}</Descriptions.Item>
        <Descriptions.Item label="Node">{ElectronDataSource.node ?? '--'}</Descriptions.Item>
      </Descriptions>
      <Modal
        open={changelog !== null}
        width="90%"
        style={{ top: 20 }}
        footer={null}
        onCancel={() => setChangelog(null)}
      >
        <ReactMarkdown children={changelog} remarkPlugins={[RemarkGfm]} />
      </Modal>
    </>
  )
}

export default Index

// 404
export const NoMatch = () => {
  return (
    <Result
      status="404"
      title="404"
      subTitle={
        <Text>
          <div>未找到页面</div>
          <div>请检查页面来源, 建议尝试从左侧菜单进入~</div>
        </Text>
      }
      extra={
        <Button type="primary" href="#/">
          去首页
        </Button>
      }
    />
  )
}
