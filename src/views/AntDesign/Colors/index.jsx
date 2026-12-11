/*
 * @Author: shuoshubao
 * @Date:   2022-04-15 14:55:02
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-06-27 13:52:25
 * @Desc 色表盘
 */
import { Button, Card, Table } from 'antd'
import React from 'react'
import { columns, dataSource } from './config'

// 原 :global 深层规则：非首列单元格 hover 时放大；写成完整字符串以便 Tailwind 扫描
const HOVER_TD_CLASS =
  '[&_.ant-table-tbody_>_tr_>_td:not(:first-child):hover]:transition-all [&_.ant-table-tbody_>_tr_>_td:not(:first-child):hover]:duration-100 [&_.ant-table-tbody_>_tr_>_td:not(:first-child):hover]:scale-[1.2] [&_.ant-table-tbody_>_tr_>_td:not(:first-child):hover]:origin-center [&_.ant-table-tbody_>_tr_>_td:not(:first-child):hover]:z-[1] [&_.ant-table-tbody_>_tr_>_td:not(:first-child):hover]:rounded-[5px] [&_.ant-table-tbody_>_tr_>_td:not(:first-child):hover]:overflow-hidden'

const Index = () => {
  return (
    <Card
      title="Ant Design Colors"
      extra={
        <Button type="link" href="https://ant.design/docs/spec/colors-cn">
          官网
        </Button>
      }
    >
      <Table
        columns={columns}
        dataSource={dataSource}
        pagination={false}
        showHeader={false}
        className={HOVER_TD_CLASS}
      />
    </Card>
  )
}

export default Index
