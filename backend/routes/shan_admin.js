/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理路由，商家/菜品/用户 CRUD 与统计接口，均有管理员校验。
 */
'use strict';

const express = require('express');
const shan_adminController = require('../controllers/shan_adminController');
const { shan_adminRequired } = require('../middlewares/shan_auth');

const shan_router = express.Router();

shan_router.use('/admin', shan_adminRequired);

shan_router.get('/admin/shops', shan_adminController.shan_adminShops);
shan_router.post('/admin/shops', shan_adminController.shan_createShop);
shan_router.put('/admin/shops/:id', shan_adminController.shan_updateShop);
shan_router.delete('/admin/shops/:id', shan_adminController.shan_deleteShop);

shan_router.get('/admin/dishes', shan_adminController.shan_adminDishes);
shan_router.post('/admin/dishes', shan_adminController.shan_createDish);
shan_router.put('/admin/dishes/:id', shan_adminController.shan_updateDish);
shan_router.delete('/admin/dishes/:id', shan_adminController.shan_deleteDish);

shan_router.get('/admin/users', shan_adminController.shan_adminUsers);
shan_router.post('/admin/users', shan_adminController.shan_createUser);
shan_router.put('/admin/users/:id', shan_adminController.shan_updateUser);
shan_router.delete('/admin/users/:id', shan_adminController.shan_deleteUser);

shan_router.get('/admin/stat/overview', shan_adminController.shan_statOverview);

module.exports = shan_router;
