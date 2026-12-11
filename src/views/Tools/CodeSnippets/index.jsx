/*
 * @Author: shuoshubao
 * @Date:   2022-04-21 14:24:16
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2023-04-11 22:40:40
 */
import { rules } from '@nbfe/tools'
import { Button, Form, Input, Modal, Select, Table, message } from 'antd'
import { ipcRenderer } from 'electron'
import { omit } from 'lodash'
import React, { useEffect, useState } from 'react'
import { PrettierParser, getDataSource, getTableColumns } from './config'

const { required } = rules

const LanguageOptions = [
  { label: 'javascript', value: 'javascript' },
  { label: 'css', value: 'css' },
  { label: 'typescript', value: 'typescript' }
]

const Index = () => {
  const [form] = Form.useForm()
  const [dataSource, setDataSource] = useState([])
  const [modalData, setModalData] = useState({
    visible: false,
    action: ''
  })
  const [viewCode, setViewCode] = useState(null)

  const load = () => {
    setDataSource(getDataSource())
  }

  useEffect(() => {
    load()
  }, [])

  const handleSubmit = async () => {
    const formData = await form.validateFields()
    const { title, code, language } = formData
    const allCodeSnippets = ipcRenderer.sendSync('getGistStore')
    if (modalData.action === 'add' && Object.keys(allCodeSnippets).includes(title)) {
      message.error('标题已存在, 不可新增')
      return
    }
    const { stderr, stdout } = await ipcRenderer.invoke('getPrettierFormatCode', code, {
      parser: PrettierParser[language],
      semi: false, // 不要分号
      singleQuote: true // 单引号
    })
    if (stderr) {
      message.error('代码有误, 请检查')
      return
    }
    formData.code = stdout
    ipcRenderer.send('setGistStore', title, omit(formData, ['title']))
    setModalData({ visible: false })
    message.success('提交成功')
    load()
  }

  return (
    <>
      <Table
        rowKey="title"
        dataSource={dataSource}
        columns={getTableColumns({ setModalData, onViewCode: setViewCode })}
        title={() => (
          <Button
            type="primary"
            onClick={() => {
              form.resetFields()
              setModalData({
                visible: true,
                action: 'add',
                data: null
              })
            }}
          >
            新增
          </Button>
        )}
      />
      <Modal
        title={modalData.action === 'add' ? '新增代码片段' : '编辑代码片段'}
        open={modalData.visible}
        onOk={handleSubmit}
        width={600}
        style={{ top: 20 }}
        destroyOnHidden
        onCancel={() => {
          setModalData({ visible: false })
        }}
      >
        <Form
          form={form}
          initialValues={modalData.data || { language: LanguageOptions[0].value }}
          style={{ marginTop: 15 }}
        >
          <Form.Item name="title" label="标题" rules={[required]}>
            <Input />
          </Form.Item>
          <Form.Item name="language" label="语言">
            <Select options={LanguageOptions} />
          </Form.Item>
          <Form.Item name="description" label="描述" rules={[required]}>
            <Input.TextArea />
          </Form.Item>
          <Form.Item name="code" label="代码" rules={[required]}>
            <Input.TextArea rows={10} />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title="代码"
        open={viewCode !== null}
        width="90%"
        style={{ top: 20 }}
        footer={null}
        onCancel={() => setViewCode(null)}
      >
        <pre>
          <code className="hljs language-javascript">
            <div dangerouslySetInnerHTML={{ __html: viewCode }} />
          </code>
        </pre>
      </Modal>
    </>
  )
}

Index.displayName = 'CodeSnippets'

export default Index
