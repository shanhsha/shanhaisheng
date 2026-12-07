/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：用户业务路由，收藏与订单均需登录。
 */
'use strict';

const express = require('express');
const shan_userController = require('../controllers/shan_userController');
const { shan_authRequired } = require('../middlewares/shan_auth');

const shan_router = express.Router();

shan_router.get('/favorites', shan_authRequired, shan_userController.shan_getFavorites);
shan_router.post('/favorites', shan_authRequired, shan_userController.shan_addFavorite);
shan_router.delete('/favorites/:shopId', shan_authRequired, shan_userController.shan_removeFavorite);

shan_router.get('/orders', shan_authRequired, shan_userController.shan_getOrders);
shan_router.get('/orders/:id', shan_authRequired, shan_userController.shan_getOrderDetail);
shan_router.post('/orders', shan_authRequired, shan_userController.shan_createOrder);

module.exports = shan_router;
