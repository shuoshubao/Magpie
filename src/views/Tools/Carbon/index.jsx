/*
 * @Author: shuoshubao
 * @Date:   2022-04-15 14:55:02
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-06-27 13:52:26
 * @Desc Carbon
 */
import { injectHighlightStyle } from '@/utils/highlight'
import { classNames, copyText, convertDataToEnum } from '@nbfe/tools'
import { Button, Card, ColorPicker, Form, Input, InputNumber, Modal, Select, Space, message } from 'antd'
import { ipcRenderer, shell } from 'electron'
import hljs from 'highlight.js/lib/core'
import html2canvas from 'html2canvas'
import { pick } from 'lodash'
import React, { useEffect, useRef, useState } from 'react'
import { HighlightThemes } from './config'

const { TextArea } = Input

const CONTROL_WIDTH = 160

const INITIAL_VALUES = {
  theme: HighlightThemes[0].value,
  language: 'javascript',
  background: 'rgba(171,184,195,1)',
  title: '',
  padding: 56,
  width: 800,
  code: "console.log('hello, world')"
}

const LanguageOptions = convertDataToEnum([
  'javascript',
  'typescript',
  'json',
  'css',
  'less',
  'scss',
  'shell',
  'bash',
  'plaintext'
])

const Index = () => {
  const containerRef = useRef()
  const [form] = Form.useForm()

  const [visible, setVisible] = useState(false)
  const [imgSrc, setImgSrc] = useState()
  const [config, setConfig] = useState(INITIAL_VALUES)
  const [highlightCode, setHighlightCode] = useState(() => {
    const { language, code } = INITIAL_VALUES
    return hljs.highlight(code, { language }).value
  })

  const handleSubmit = changedValues => {
    const formData = form.getFieldsValue(true)
    setConfig(formData)
    if (changedValues && 'theme' in changedValues) {
      injectHighlightStyle(formData.theme)
    }
    const { language, code } = formData
    setHighlightCode(hljs.highlight(code, { language }).value)
  }

  const handlePreview = async () => {
    const canvas = await html2canvas(containerRef.current)
    setImgSrc(canvas.toDataURL())
    setVisible(true)
  }

  const handleDownload = async () => {
    const canvas = await html2canvas(containerRef.current)
    const filePath = await ipcRenderer.sendSync('saveImgae', canvas.toDataURL(), `Carbon_${Date.now()}.png`)
    message.success(['下载成功', filePath].join(': '))
    shell.showItemInFolder(filePath)
  }

  const handleCopy = async () => {
    const canvas = await html2canvas(containerRef.current)
    await ipcRenderer.sendSync('copyImage', canvas.toDataURL())
    message.success('复制成功, 可直接粘贴图片')
  }

  const handleCopyDataURL = async () => {
    const canvas = await html2canvas(containerRef.current)
    copyText(canvas.toDataURL())
    message.success('复制成功')
  }

  useEffect(() => {
    injectHighlightStyle(INITIAL_VALUES.theme)
  }, [])

  return (
    <>
      <Card
        title="Carbon"
        extra={
          <Button type="link" href="https://carbon.now.sh">
            官网
          </Button>
        }
      >
        <Form
          form={form}
          layout="inline"
          className="gap-x-[16px] gap-y-[12px]"
          initialValues={INITIAL_VALUES}
          onValuesChange={handleSubmit}
          styles={{ label: { width: 72 } }}
        >
          <Form.Item name="theme" label="主题">
            <Select style={{ width: CONTROL_WIDTH }} options={HighlightThemes} />
          </Form.Item>
          <Form.Item name="language" label="语言">
            <Select style={{ width: CONTROL_WIDTH }} options={LanguageOptions} />
          </Form.Item>
          <Form.Item name="background" label="背景色" getValueFromEvent={(_, css) => css}>
            <ColorPicker className="justify-start!" showText style={{ width: CONTROL_WIDTH }} />
          </Form.Item>
          <Form.Item name="title" label="标题">
            <Input style={{ width: CONTROL_WIDTH }} />
          </Form.Item>
          <Form.Item name="padding" label="padding">
            <InputNumber style={{ width: CONTROL_WIDTH }} />
          </Form.Item>
          <Form.Item name="width" label="宽度">
            <InputNumber style={{ width: CONTROL_WIDTH }} min={300} />
          </Form.Item>
          <Form.Item name="code" style={{ flexBasis: '100%' }}>
            <TextArea rows={5} style={{ width: '100%' }} placeholder="在此处粘贴代码" />
          </Form.Item>
        </Form>
      </Card>
      <Space className="mt-2">
        <Button type="primary" onClick={handlePreview}>
          预览大图
        </Button>
        <Button type="primary" onClick={handleDownload}>
          下载图片
        </Button>
        <Button type="primary" onClick={handleCopy}>
          复制图片
        </Button>
        <Button type="primary" onClick={handleCopyDataURL}>
          复制 DataURL
        </Button>
      </Space>
      <div
        ref={containerRef}
        className={classNames('mx-auto mt-[12px]', { 'hidden!': !config.code })}
        style={pick(config, ['padding', 'background', 'width'])}
      >
        <div className="overflow-hidden rounded-[4px] shadow-[0_20px_68px_rgb(0_0_0_/_55%)]">
          <div className={classNames('hljs h-[24px] leading-[24px] text-center text-white! py-[4px] px-3')}>
            <svg className="float-left" xmlns="http://www.w3.org/2000/svg" width="54" height="14" viewBox="0 0 54 14">
              <g fill="none" fillRule="evenodd" transform="translate(1 1)">
                <circle cx="6" cy="6" r="6" fill="#FF5F56" stroke="#E0443E" strokeWidth=".5" />
                <circle cx="26" cy="6" r="6" fill="#FFBD2E" stroke="#DEA123" strokeWidth=".5" />
                <circle cx="46" cy="6" r="6" fill="#27C93F" stroke="#1AAB29" strokeWidth=".5" />
              </g>
            </svg>
            <span className="text-center">{config.title}</span>
          </div>
          <pre>
            <code className={`hljs language-${config.language}`}>
              <div dangerouslySetInnerHTML={{ __html: highlightCode }} />
            </code>
          </pre>
        </div>
      </div>
      <Modal
        open={visible}
        title="查看图片"
        width="calc(100% - 130px)"
        style={{ top: 40 }}
        styles={{ body: { textAlign: 'center' } }}
        onCancel={() => {
          setVisible(false)
        }}
        footer={null}
      >
        <img src={imgSrc} />
      </Modal>
    </>
  )
}

Index.displayName = 'Carbon'

export default Index
