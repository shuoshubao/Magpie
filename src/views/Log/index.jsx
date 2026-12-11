/*
 * @Author: shuoshubao
 * @Date:   2022-04-12 20:59:52
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-04-27 17:20:13
 */
import { LogColors } from '@/configs'
import SyncOutlined from '@ant-design/icons/SyncOutlined'
import { Button, Listy, Space, Tag, Tooltip } from 'antd'
import { ipcRenderer, shell } from 'electron'
import React, { useEffect, useState } from 'react'

const HEADER_FOOTER_PADDING = '8px 16px'
const BORDER = '1px solid #f0f0f0'

export default () => {
  const [LogList, setLogList] = useState([])

  const { LOG_APTH } = ipcRenderer.sendSync('getMainConfig')

  const initData = () => {
    const text = ipcRenderer.sendSync('fs', 'readFileSync', LOG_APTH)
    const list = text
      .split('\n')
      .filter(Boolean)
      .map(v => {
        const [a, b, c, ...d] = v.split(' ')
        const time = [a.slice(1), b.slice(0, -1)].join(' ')
        return {
          time,
          shortTime: time.slice(11, 19),
          type: c.slice(1, -1),
          text: d.join(' ')
        }
      })
    setLogList(list)
  }

  useEffect(() => {
    initData()
  }, [setLogList])

  const header = (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span>运行日志</span>
      <SyncOutlined
        onClick={() => {
          initData()
        }}
      />
    </div>
  )

  const footer = (
    <Button
      type="link"
      size="small"
      onClick={() => {
        shell.showItemInFolder(LOG_APTH)
      }}
    >
      查看日志文件
    </Button>
  )

  return (
    <div style={{ margin: -10, padding: 10, height: 'calc(100% + 20px)' }}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          border: BORDER,
          borderRadius: 6,
          overflow: 'hidden'
        }}
      >
        <div style={{ padding: HEADER_FOOTER_PADDING, borderBottom: BORDER }}>{header}</div>
        <div style={{ flex: 1, minHeight: 0 }}>
          <Listy
            items={[...LogList].reverse()}
            rowKey={(item, index) => index}
            virtual={false}
            styles={{ item: { padding: '5px 10px' } }}
            itemRender={item => {
              const { time, shortTime, type, text } = item
              const color = LogColors[type]
              return (
                <Space>
                  <Tooltip title={time}>{shortTime}</Tooltip>
                  <Tag color={color}>{type}</Tag>
                  <span>{text}</span>
                </Space>
              )
            }}
          />
        </div>
        <div style={{ padding: HEADER_FOOTER_PADDING, borderTop: BORDER }}>{footer}</div>
      </div>
    </div>
  )
}
