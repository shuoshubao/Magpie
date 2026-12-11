/*
 * @Author: shuoshubao
 * @Date:   2022-04-07 21:05:13
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-06-27 13:52:25
 */
import SelectFolder from '@/components/SelectFolder'
import { Colors } from '@/configs'
import CopyOutlined from '@ant-design/icons/CopyOutlined'
import DeleteOutlined from '@ant-design/icons/DeleteOutlined'
import { copyText, isEmptyArray, rules } from '@nbfe/tools'
import { Button, Card, Collapse, Form, Input, Modal, Popconfirm, Switch, message } from 'antd'
import { ipcRenderer } from 'electron'
import { map, range } from 'lodash'
import React, { useEffect, useRef, useState } from 'react'

const { required } = rules

export const Index = () => {
  const [gitForm] = Form.useForm()
  const [addForm] = Form.useForm()
  const customerGitConfigRefs = useRef(range(10).map(() => null))

  const [GitConfigs, setGitConfigs] = useState([])
  const [visible, setVisible] = useState(false)

  const fetchData = async () => {
    const list = await ipcRenderer.invoke('get-git-ssh-config')
    setGitConfigs(list)
  }

  useEffect(() => {
    fetchData()
  }, [setGitConfigs])

  const handleSaveGlobalGitConfig = async () => {
    const formData = await gitForm.validateFields()
    const { name, email, ignorecase } = formData
    ipcRenderer.sendSync('execaCommandSync', `git config --global user.name ${name}`)
    ipcRenderer.sendSync('execaCommandSync', `git config --global user.email ${email}`)
    ipcRenderer.sendSync('execaCommandSync', `git config --global core.ignorecase ${JSON.stringify(ignorecase)}`)
    message.success('更新成功')
  }

  const handleUpdate = async ({ index, configName, hostName }) => {
    const form = customerGitConfigRefs.current[index]
    const formData = await form.validateFields()
    const { name, email, gitdirs } = formData
    await ipcRenderer.invoke('ssh-config', 'update', {
      configName,
      hostName,
      name,
      email,
      gitdirs
    })
    message.success('更新成功')
  }

  const handleAdd = async () => {
    const formData = await addForm.validateFields()
    const { configName, hostName, name, email } = formData
    if (map(GitConfigs, 'hostName').includes(hostName)) {
      message.error(`服务器域名${hostName}已存在, 不可重复添加`)
      return
    }
    await ipcRenderer.invoke('ssh-keygen', {
      location: configName,
      comment: name
    })
    await ipcRenderer.invoke('ssh-config', 'append', {
      configName,
      hostName,
      name,
      email
    })
    setVisible(false)
    fetchData()
    message.success('新增成功')
  }

  const globalName = ipcRenderer.sendSync('execaCommandSync', 'git config --global user.name')
  const globalEmail = ipcRenderer.sendSync('execaCommandSync', 'git config --global user.email')
  const globalIgnorecase = ipcRenderer.sendSync('execaCommandSync', 'git config --global core.ignorecase') || 'true'

  return (
    <>
      <Card
        title="Git 全局配置"
        extra={
          <Button type="primary" onClick={handleSaveGlobalGitConfig}>
            保存
          </Button>
        }
      >
        <Form
          form={gitForm}
          layout="horizontal"
          initialValues={{ name: globalName, email: globalEmail, ignorecase: JSON.parse(globalIgnorecase) }}
        >
          <Form.Item name="name" label="用户名" rules={[required]}>
            <Input style={{ width: 300 }} />
          </Form.Item>
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              required,
              {
                type: 'email',
                message: '不是有效的邮箱'
              }
            ]}
          >
            <Input style={{ width: 300 }} />
          </Form.Item>
          <Form.Item name="ignorecase" label="忽略文件名大小写" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Card>
      <Card
        title="用户配置"
        extra={
          <Button
            type="primary"
            onClick={() => {
              setVisible(true)
            }}
          >
            新增配置
          </Button>
        }
        className="mt-2!"
      >
        {!isEmptyArray(GitConfigs) && (
          <Collapse
            defaultActiveKey={map(GitConfigs, 'configName')}
            items={GitConfigs.map((v, i) => {
              const { configName, hostName } = v
              return {
                key: configName,
                label: ['配置', configName].join('-'),
                extra: (
                  <Popconfirm
                    title={['确定要删除【', configName, '】吗？'].join('')}
                    placement="topRight"
                    onConfirm={async e => {
                      e.stopPropagation()
                      await ipcRenderer.invoke('ssh-config', 'remove', {
                        configName,
                        hostName
                      })
                      fetchData()
                      message.success('删除成功')
                    }}
                    onCancel={e => {
                      e.stopPropagation()
                    }}
                  >
                    <DeleteOutlined
                      style={{ color: Colors.red }}
                      onClick={e => {
                        e.stopPropagation()
                      }}
                    />
                  </Popconfirm>
                ),
                children: (
                  <Form
                    ref={form => {
                      customerGitConfigRefs.current[i] = form
                    }}
                    layout="horizontal"
                    initialValues={v}
                  >
                    <Form.Item name="hostName" label="Git服务器域名">
                      <Input disabled style={{ width: 400 }} />
                    </Form.Item>
                    <Form.Item name="name" label="用户名" rules={[required]}>
                      <Input style={{ width: 400 }} />
                    </Form.Item>
                    <Form.Item name="email" label="邮箱" rules={[required]}>
                      <Input style={{ width: 400 }} />
                    </Form.Item>
                    <Form.Item name="sshPublicKey" label="SSH公钥" tooltip="自动生成, 不可手动更改">
                      <Input
                        style={{ width: 400 }}
                        readOnly
                        suffix={
                          <CopyOutlined
                            onClick={() => {
                              copyText(v.sshPublicKey)
                              message.success('复制成功')
                            }}
                          />
                        }
                      />
                    </Form.Item>
                    <Form.Item name="gitdirs" label="目录">
                      <SelectFolder style={{ width: 400 }} readOnly allowClear />
                    </Form.Item>
                    <Button type="primary" onClick={() => handleUpdate({ index: i, configName, hostName })}>
                      保存
                    </Button>
                  </Form>
                )
              }
            })}
          />
        )}
      </Card>
      <Modal
        title="新增配置"
        open={visible}
        onOk={handleAdd}
        onCancel={() => {
          setVisible(false)
        }}
        destroyOnHidden
      >
        <Form form={addForm} layout="horizontal" style={{ marginTop: 15 }}>
          <Form.Item
            name="configName"
            label="配置名称"
            tooltip="仅支持字母, 如 Github"
            rules={[
              required,
              {
                pattern: /^[a-zA-Z]{2,}$/,
                message: '仅支持字母, 且至少2位'
              }
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="hostName"
            label="Git服务器域名"
            tooltip="Git服务器域名, 如 github.com"
            rules={[
              required,
              {
                type: 'url',
                transform: value => ['https://', value].join('')
              }
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="name" label="用户名" rules={[required]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              required,
              {
                type: 'email',
                message: '邮箱不合法'
              }
            ]}
          >
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default Index
