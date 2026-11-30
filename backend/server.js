/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-11-30
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：服务入口，固定监听 9307 端口。
 */
'use strict';

const shanApp = require('./app');

const SHAN_PORT = 9307;

shanApp.listen(SHAN_PORT, () => {
  console.log(`[shan_server] 服务已启动：http://localhost:${SHAN_PORT}`);
  console.log(`[shan_server] 首页地址：http://localhost:${SHAN_PORT}/index.html`);
});
