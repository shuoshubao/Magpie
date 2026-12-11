/*
 * @Author: shuoshubao
 * @Date:   2022-04-15 14:55:02
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-06-27 13:52:26
 * @Desc 图片占位符
 */
import { copyText } from '@nbfe/tools'
import { Button, Card, ColorPicker, Form, Input, InputNumber, Space, message } from 'antd'
import { ipcRenderer, shell } from 'electron'
import React, { useEffect, useRef } from 'react'

const CONTROL_WIDTH = 160

const INITIAL_VALUES = {
  width: 800,
  height: 200,
  text: '800x200',
  color: '#000',
  background: '#969696'
}

const Index = () => {
  const canvasRef = useRef()
  const [form] = Form.useForm()

  const handleSubmit = values => {
    const { width, height, color, background, text } = values
    const canvas = canvasRef.current
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = background
    ctx.fillRect(0, 0, width, height)
    ctx.fill()
    ctx.font = '30px Arial'
    const { width: textWidth } = ctx.measureText(text)
    ctx.fillStyle = color
    ctx.fillText(text, (width - textWidth) / 2, height / 2)
    ctx.fill()
  }

  useEffect(() => {
    handleSubmit(INITIAL_VALUES)
  }, [])

  const handleDownload = async () => {
    const canvas = canvasRef.current
    const filePath = await ipcRenderer.sendSync('saveImgae', canvas.toDataURL(), `Placeholder_${Date.now()}.png`)
    message.success(['下载成功', filePath].join(': '))
    shell.showItemInFolder(filePath)
  }

  const handleCopy = async () => {
    const canvas = canvasRef.current
    await ipcRenderer.sendSync('copyImage', canvas.toDataURL())
    message.success('复制成功, 可直接粘贴图片')
  }

  const handleCopyDataURL = async () => {
    const canvas = canvasRef.current
    copyText(canvas.toDataURL())
    message.success('复制成功')
  }

  return (
    <>
      <Card
        title="图片占位符"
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
          onValuesChange={(changedValues, allValues) => {
            if ('width' in changedValues || 'height' in changedValues) {
              const text = `${allValues.width}x${allValues.height}`
              form.setFieldValue('text', text)
              handleSubmit({ ...allValues, text })
            } else {
              handleSubmit(allValues)
            }
          }}
          styles={{ label: { width: 56 } }}
        >
          <Form.Item name="width" label="宽度">
            <InputNumber style={{ width: CONTROL_WIDTH }} />
          </Form.Item>
          <Form.Item name="height" label="高度">
            <InputNumber style={{ width: CONTROL_WIDTH }} />
          </Form.Item>
          <Form.Item name="text" label="内容">
            <Input style={{ width: CONTROL_WIDTH }} readOnly />
          </Form.Item>
          <Form.Item name="color" label="颜色" getValueFromEvent={(_, css) => css}>
            <ColorPicker className="justify-start!" showText style={{ width: CONTROL_WIDTH }} />
          </Form.Item>
          <Form.Item name="background" label="背景色" getValueFromEvent={(_, css) => css}>
            <ColorPicker className="justify-start!" showText style={{ width: CONTROL_WIDTH }} />
          </Form.Item>
        </Form>
      </Card>
      <Card className="mt-2!">
        <Space>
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
        <div className="mt-2">
          <canvas ref={canvasRef} />
        </div>
      </Card>
    </>
  )
}

Index.displayName = 'Placeholder'

export default Index
