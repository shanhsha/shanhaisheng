/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-11-30
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：Express 应用装配，统一 /api 前缀、跨域与静态资源托管。
 */
'use strict';

const path = require('path');
const express = require('express');
const cors = require('cors');

const shanHealthRouter = require('./routes/shan_health');
const shanDatabaseRouter = require('./routes/shan_databaseTest');
const shanAuthRouter = require('./routes/shan_auth');
const shanPublicRouter = require('./routes/shan_public');
const shanUserRouter = require('./routes/shan_user');
const shanAdminRouter = require('./routes/shan_admin');
const shanAiRouter = require('./routes/shan_ai');

const shanApp = express();

// 支持所有跨域访问
shanApp.use(cors());
shanApp.use(express.json());
shanApp.use(express.urlencoded({ extended: false }));

// 所有接口统一挂载在 /api 前缀下
shanApp.use('/api', shanHealthRouter);
shanApp.use('/api', shanDatabaseRouter);
shanApp.use('/api', shanAuthRouter);
shanApp.use('/api', shanPublicRouter);
shanApp.use('/api', shanUserRouter);
shanApp.use('/api', shanAdminRouter);
shanApp.use('/api', shanAiRouter);

// 托管前端静态资源
shanApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 未匹配到的接口统一返回 JSON
shanApp.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 统一错误处理
shanApp.use((shanError, req, res, next) => {
  console.error('[shan_app] 服务器内部错误：', shanError);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

module.exports = shanApp;
