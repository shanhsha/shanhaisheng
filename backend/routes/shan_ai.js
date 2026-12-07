/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 点餐推荐路由。
 */
'use strict';

const express = require('express');
const shan_aiController = require('../controllers/shan_aiController');

const shan_router = express.Router();

shan_router.post('/ai/recommend', shan_aiController.shan_recommend);

module.exports = shan_router;
