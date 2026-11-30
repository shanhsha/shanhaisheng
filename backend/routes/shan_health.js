/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-11-30
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：健康检查路由，挂载在 /api 前缀下。
 */
'use strict';

const express = require('express');
const { shan_getHealth } = require('../controllers/shan_healthController');

const shanRouter = express.Router();

shanRouter.get('/health', shan_getHealth);

module.exports = shanRouter;
