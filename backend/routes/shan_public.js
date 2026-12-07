/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：公共路由，分类、商家、菜品与搜索。
 */
'use strict';

const express = require('express');
const shan_shopController = require('../controllers/shan_shopController');

const shan_router = express.Router();

shan_router.get('/categories', shan_shopController.shan_getCategories);
shan_router.get('/shops', shan_shopController.shan_getShops);
shan_router.get('/shops/:id', shan_shopController.shan_getShopDetail);
shan_router.get('/shops/:id/dishes', shan_shopController.shan_getShopDishes);
shan_router.get('/dishes/:id', shan_shopController.shan_getDishDetail);
shan_router.get('/search', shan_shopController.shan_search);

module.exports = shan_router;
