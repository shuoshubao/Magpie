/*
 * @Author: shuoshubao
 * @Date:   2022-04-22 15:53:59
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-06-27 13:52:25
 * @Desc: 项目列表
 */
import FolderOpenOutlined from '@ant-design/icons/FolderOpenOutlined'
import { dialog } from '@electron/remote'
import { Button, Table, Typography, message, notification } from 'antd'
import { ipcRenderer } from 'electron'
import React, { useCallback, useEffect, useState } from 'react'
import { getTableColumns } from './config'

const { Text } = Typography
const GIT_DIR = '.git'
const PACKAGE_FILE = 'package.json'
const exists = filePath => ipcRenderer.sendSync('fs', 'existsSync', filePath)

const Index = () => {
  const [dataSource, setDataSource] = useState([])

  const fetchProjects = useCallback(() => {
    const projects = ipcRenderer.sendSync('getStore', 'projects')
    const list = projects
      .filter(v => exists(`${v}/${GIT_DIR}`) && exists(`${v}/${PACKAGE_FILE}`))
      .map(v => {
        let pkg = ipcRenderer.sendSync('fs', 'readFileSync', `${v}/${PACKAGE_FILE}`)
        // 旧主进程跨 Electron 45 IPC 会把 Buffer 退化成 Uint8Array，这里统一转字符串
        if (!Buffer.isBuffer(pkg) && typeof pkg !== 'string') {
          pkg = Buffer.from(pkg).toString()
        }
        return {
          path: v,
          pkg: JSON.parse(pkg)
        }
      })
    setDataSource(list)
  }, [])

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  const handleSelectProject = async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openDirectory']
    })
    if (canceled) {
      return
    }
    const [filePath] = filePaths
    const gitExisted = exists(`${filePath}/${GIT_DIR}`)
    const packageExisted = exists(`${filePath}/${PACKAGE_FILE}`)
    if (!gitExisted || !packageExisted) {
      notification.error({
        placement: 'top',
        message: '此目录不是 Git 存储库',
        description: (
          <div>
            <span>请保证所选目录下游</span>
            <Text> .git </Text>
            <span>目录和</span>
            <Text> package.json </Text>
            <span>文件</span>
          </div>
        ),
        style: {
          width: 500
        }
      })
      return
    }
    const projects = ipcRenderer.sendSync('getStore', 'projects')
    if (projects.includes(filePath)) {
      message.error('该项目已添加, 请勿重复操作')
      return
    }
    projects.unshift(filePath)
    ipcRenderer.send('setStore', 'projects', projects)
    fetchProjects()
  }

  return (
    <Table
      rowKey="path"
      columns={getTableColumns({ onDeleted: fetchProjects })}
      dataSource={dataSource}
      pagination={false}
      title={() => {
        return (
          <Button type="primary" icon={<FolderOpenOutlined />} onClick={handleSelectProject}>
            新增项目
          </Button>
        )
      }}
    />
  )
}

Index.displayName = 'Projects'

export default Index
