/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：认证路由，注册、登录与当前用户信息。
 */
'use strict';

const express = require('express');
const shan_authController = require('../controllers/shan_authController');
const { shan_authRequired } = require('../middlewares/shan_auth');

const shan_router = express.Router();

shan_router.post('/auth/register', shan_authController.shan_register);
shan_router.post('/auth/admin-register', shan_authController.shan_adminRegister);
shan_router.post('/auth/login', shan_authController.shan_login);
shan_router.get('/auth/me', shan_authRequired, shan_authController.shan_me);

module.exports = shan_router;
