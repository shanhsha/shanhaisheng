/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：用户业务控制器，包含收藏与订单接口，订单使用事务写入主表与明细表。
 */
'use strict';

const shanPool = require('../config/shan_db');
const { shan_ok, shan_list, shan_fail, shan_pageParams } = require('../utils/shan_response');

async function shan_getFavorites(req, res, next) {
  try {
    const [shan_rows] = await shanPool.query(
      `SELECT f.id AS favorite_id, f.created_at AS favorite_time, s.*, c.name AS category_name
         FROM shan_favorites f
         JOIN shan_shops s ON f.shop_id = s.id
         LEFT JOIN shan_categories c ON s.category_id = c.id
        WHERE f.user_id = ?
        ORDER BY f.created_at DESC`,
      [req.shan_user.id]
    );
    shan_ok(res, shan_rows, '获取收藏成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_addFavorite(req, res, next) {
  const shan_shopId = parseInt((req.body || {}).shopId, 10);
  if (!shan_shopId) {
    shan_fail(res, 400, '商家 ID 不合法');
    return;
  }
  try {
    const [shan_shops] = await shanPool.query('SELECT id FROM shan_shops WHERE id = ?', [shan_shopId]);
    if (!shan_shops.length) {
      shan_fail(res, 404, '商家不存在');
      return;
    }
    await shanPool.query(
      'INSERT IGNORE INTO shan_favorites (user_id, shop_id) VALUES (?, ?)',
      [req.shan_user.id, shan_shopId]
    );
    shan_ok(res, { shopId: shan_shopId }, '收藏成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_removeFavorite(req, res, next) {
  const shan_shopId = parseInt(req.params.shopId, 10);
  if (!shan_shopId) {
    shan_fail(res, 400, '商家 ID 不合法');
    return;
  }
  try {
    await shanPool.query('DELETE FROM shan_favorites WHERE user_id = ? AND shop_id = ?', [req.shan_user.id, shan_shopId]);
    shan_ok(res, { shopId: shan_shopId }, '已取消收藏');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_getOrders(req, res, next) {
  const { shan_page, shan_size, shan_offset } = shan_pageParams(req.query);
  const shan_status = String(req.query.status || '').trim();
  const shan_where = ['o.user_id = ?'];
  const shan_params = [req.shan_user.id];

  if (shan_status) {
    shan_where.push('o.status = ?');
    shan_params.push(shan_status);
  }

  try {
    const [shan_countRows] = await shanPool.query(
      `SELECT COUNT(*) AS total FROM shan_orders o WHERE ${shan_where.join(' AND ')}`,
      shan_params
    );
    const [shan_rows] = await shanPool.query(
      `SELECT o.*, s.name AS shop_name, s.image AS shop_image
         FROM shan_orders o
         LEFT JOIN shan_shops s ON o.shop_id = s.id
        WHERE ${shan_where.join(' AND ')}
        ORDER BY o.created_at DESC
        LIMIT ? OFFSET ?`,
      [...shan_params, shan_size, shan_offset]
    );

    if (shan_rows.length) {
      const shan_ids = shan_rows.map((item) => item.id);
      const [shan_itemRows] = await shanPool.query(
        'SELECT * FROM shan_order_items WHERE order_id IN (?)',
        [shan_ids]
      );
      shan_rows.forEach((shan_order) => {
        shan_order.items = shan_itemRows.filter((item) => item.order_id === shan_order.id);
      });
    }

    shan_list(res, shan_rows, shan_countRows[0].total, shan_page, shan_size, '获取订单成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_getOrderDetail(req, res, next) {
  const shan_id = parseInt(req.params.id, 10);
  if (!shan_id) {
    shan_fail(res, 400, '订单 ID 不合法');
    return;
  }
  try {
    const [shan_rows] = await shanPool.query(
      `SELECT o.*, s.name AS shop_name, s.image AS shop_image, s.address AS shop_address
         FROM shan_orders o
         LEFT JOIN shan_shops s ON o.shop_id = s.id
        WHERE o.id = ?`,
      [shan_id]
    );
    if (!shan_rows.length) {
      shan_fail(res, 404, '订单不存在');
      return;
    }
    const shan_order = shan_rows[0];
    if (shan_order.user_id !== req.shan_user.id && req.shan_user.role !== 'admin') {
      shan_fail(res, 403, '无权查看该订单');
      return;
    }
    const [shan_items] = await shanPool.query('SELECT * FROM shan_order_items WHERE order_id = ?', [shan_id]);
    shan_order.items = shan_items;
    shan_ok(res, shan_order, '获取订单详情成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_createOrder(req, res, next) {
  const shan_body = req.body || {};
  const shan_shopId = parseInt(shan_body.shopId, 10);
  const shan_address = String(shan_body.address || '').trim();
  const shan_items = Array.isArray(shan_body.items) ? shan_body.items : [];

  if (!shan_shopId) {
    shan_fail(res, 400, '请选择商家');
    return;
  }
  if (shan_address.length < 5) {
    shan_fail(res, 400, '请填写完整的收货地址（不少于 5 个字）');
    return;
  }
  if (!shan_items.length) {
    shan_fail(res, 400, '购物车为空，无法下单');
    return;
  }

  const shan_normalized = [];
  for (const shan_item of shan_items) {
    const shan_dishId = parseInt(shan_item.dishId, 10);
    const shan_quantity = parseInt(shan_item.quantity, 10);
    if (!shan_dishId || !Number.isFinite(shan_quantity) || shan_quantity < 1 || shan_quantity > 99) {
      shan_fail(res, 400, '菜品数量不合法');
      return;
    }
    shan_normalized.push({ dishId: shan_dishId, quantity: shan_quantity });
  }

  const shan_connection = await shanPool.getConnection();
  try {
    const [shan_shops] = await shan_connection.query('SELECT * FROM shan_shops WHERE id = ? AND status = 1', [shan_shopId]);
    if (!shan_shops.length) {
      shan_fail(res, 404, '商家不存在或已休息');
      return;
    }

    const shan_ids = shan_normalized.map((item) => item.dishId);
    const [shan_dishes] = await shan_connection.query(
      'SELECT * FROM shan_dishes WHERE id IN (?) AND shop_id = ? AND status = 1',
      [shan_ids, shan_shopId]
    );
    if (shan_dishes.length !== shan_ids.length) {
      shan_fail(res, 400, '部分菜品已下架，请刷新后重试');
      return;
    }

    let shan_goodsTotal = 0;
    const shan_detailRows = shan_normalized.map((item) => {
      const shan_dish = shan_dishes.find((row) => row.id === item.dishId);
      shan_goodsTotal += Number(shan_dish.price) * item.quantity;
      return {
        dish_id: shan_dish.id,
        dish_name: shan_dish.name,
        price: shan_dish.price,
        quantity: item.quantity
      };
    });

    const shan_shop = shan_shops[0];
    const shan_total = Number((shan_goodsTotal + Number(shan_shop.delivery_fee)).toFixed(2));
    if (shan_total < Number(shan_shop.min_order)) {
      shan_fail(res, 400, `未达到起送价 ${Number(shan_shop.min_order).toFixed(2)} 元`);
      return;
    }

    const shan_orderNo = 'SHAN' + Date.now() + String(Math.floor(Math.random() * 900) + 100);
    await shan_connection.beginTransaction();

    const [shan_insertResult] = await shan_connection.query(
      `INSERT INTO shan_orders (order_no, user_id, shop_id, total_amount, address, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [shan_orderNo, req.shan_user.id, shan_shopId, shan_total, shan_address]
    );

    const shan_values = shan_detailRows.map((item) => [
      shan_insertResult.insertId,
      item.dish_id,
      item.dish_name,
      item.price,
      item.quantity
    ]);
    await shan_connection.query(
      'INSERT INTO shan_order_items (order_id, dish_id, dish_name, price, quantity) VALUES ?',
      [shan_values]
    );

    await shan_connection.commit();
    console.log('[shan_order] 下单成功：', shan_orderNo, shan_total);
    shan_ok(res, {
      id: shan_insertResult.insertId,
      order_no: shan_orderNo,
      total_amount: shan_total,
      status: 'pending'
    }, '下单成功');
  } catch (shanError) {
    await shan_connection.rollback();
    next(shanError);
  } finally {
    shan_connection.release();
  }
}

module.exports = {
  shan_getFavorites,
  shan_addFavorite,
  shan_removeFavorite,
  shan_getOrders,
  shan_getOrderDetail,
  shan_createOrder
};
