/*
 * @Author: shuoshubao
 * @Date:   2022-04-08 16:27:39
 * @Last Modified by:   shuoshubao
 * @Last Modified time: 2022-04-12 20:08:38
 */

import Koa from 'koa'
import koaBody from 'koa-body'
import { KOA_PROT } from '../main/config.mjs'

const app = new Koa()

app.use(koaBody({ patchKoa: true }))

app.use(async ctx => {
  ctx.body = {
    code: 0,
    msg: '',
    data: 'electron'
  }
})

app.listen(KOA_PROT)
