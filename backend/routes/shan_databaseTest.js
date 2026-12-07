/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-11-30
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试路由，挂载在 /api 前缀下。
 */
'use strict';

const express = require('express');
const { shan_testDatabase } = require('../controllers/shan_databaseController');

const shanRouter = express.Router();

shanRouter.post('/database/test', shan_testDatabase);

module.exports = shanRouter;
