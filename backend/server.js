/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-07
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：服务入口，优先读取环境变量 PORT（云平台部署），本地默认 9307。
 */
'use strict';

const shanApp = require('./app');

const SHAN_PORT = Number(process.env.PORT) || 9307;

shanApp.listen(SHAN_PORT, () => {
  console.log(`[shan_server] 服务已启动：http://localhost:${SHAN_PORT}`);
  console.log(`[shan_server] 首页地址：http://localhost:${SHAN_PORT}/index.html`);
});
