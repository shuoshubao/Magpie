/*
 * @Author: shuoshubao
 * @Date:   2022-04-12 15:00:05
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-06-27 13:52:26
 */
import { dialog } from '@electron/remote'
import { Button, Space, Table, message } from 'antd'
import { ipcRenderer } from 'electron'
import { last } from 'lodash'
import React, { useState } from 'react'
import { Extensions, columns } from './config'

export const Index = () => {
  const [dataSource, setDataSource] = useState([])
  const [selectedRowKeys, setSelectedRowKeys] = useState([])

  const handleSelect = async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openDirectory', 'openFile'],
      filters: [
        {
          name: 'Images',
          extensions: Extensions
        }
      ]
    })
    if (canceled) {
      message.error('你没有选择文件')
      return
    }
    const time = Date.now()
    const filePath = filePaths[0]
    const isFile = last(filePath.split('/')).includes('.')
    const files = []
    if (isFile) {
      files.push(filePath)
    } else {
      ipcRenderer
        .sendSync('globSync', [filePath, `**/*.{${Extensions.join(',')}}`].join('/'), {
          ignore: ['**/node_modules/**', '**/dist/**']
        })
        .forEach(v => {
          files.push(v)
        })
    }
    message.warning(['获取和读取所有图片耗时: ', Date.now() - time, 'ms'].join(''), 2)
    setSelectedRowKeys(files)
    setDataSource(
      files.map(v => {
        const { size } = ipcRenderer.sendSync('fs', 'statSync', v)
        const base64 = ipcRenderer.sendSync('getImageBase64', v)
        return {
          filePath,
          isFile,
          path: v,
          size,
          base64: ['data:image/png;base64,', base64].join('')
        }
      })
    )
  }

  return (
    <div>
      <Table
        columns={columns}
        rowKey="path"
        dataSource={dataSource}
        title={() => {
          return (
            <Space>
              <Button type="primary" onClick={handleSelect}>
                选择文件夹
              </Button>
              <Button type="primary" disabled={!selectedRowKeys.length}>
                开始压缩
              </Button>
            </Space>
          )
        }}
        pagination={false}
        rowSelection={{
          selectedRowKeys,
          onChange: value => {
            setSelectedRowKeys(value)
          }
        }}
        scroll={{
          y: 'calc(100vh - 20px - 53px - 43px)'
        }}
      />
    </div>
  )
}

Index.displayName = 'Tinify'

export default Index
