/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理控制器，商家/菜品/用户的 CRUD 与仪表盘统计数据。
 */
'use strict';

const bcrypt = require('bcryptjs');
const shanPool = require('../config/shan_db');
const { shan_ok, shan_list, shan_fail, shan_pageParams } = require('../utils/shan_response');

/* ---------------- 商家管理 ---------------- */

async function shan_adminShops(req, res, next) {
  const { shan_page, shan_size, shan_offset } = shan_pageParams(req.query);
  const shan_kw = String(req.query.kw || '').trim();
  const shan_where = ['1 = 1'];
  const shan_params = [];
  if (shan_kw) {
    shan_where.push('(s.name LIKE ? OR s.address LIKE ?)');
    shan_params.push('%' + shan_kw + '%', '%' + shan_kw + '%');
  }
  try {
    const [shan_countRows] = await shanPool.query(
      `SELECT COUNT(*) AS total FROM shan_shops s WHERE ${shan_where.join(' AND ')}`,
      shan_params
    );
    const [shan_rows] = await shanPool.query(
      `SELECT s.*, c.name AS category_name
         FROM shan_shops s LEFT JOIN shan_categories c ON s.category_id = c.id
        WHERE ${shan_where.join(' AND ')}
        ORDER BY s.id DESC LIMIT ? OFFSET ?`,
      [...shan_params, shan_size, shan_offset]
    );
    shan_list(res, shan_rows, shan_countRows[0].total, shan_page, shan_size);
  } catch (shanError) {
    next(shanError);
  }
}

function shan_pickShop(body) {
  return {
    categoryId: parseInt(body.categoryId, 10) || 0,
    name: String(body.name || '').trim(),
    image: String(body.image || '').trim() || '/images/shan_shop_1.jpg',
    rating: Number(body.rating) || 4.5,
    monthlySales: parseInt(body.monthlySales, 10) || 0,
    deliveryTime: parseInt(body.deliveryTime, 10) || 30,
    deliveryFee: Number(body.deliveryFee) || 0,
    minOrder: Number(body.minOrder) || 0,
    notice: String(body.notice || '').trim(),
    address: String(body.address || '').trim(),
    status: String(body.status) === '0' ? 0 : 1
  };
}

async function shan_createShop(req, res, next) {
  const shan_shop = shan_pickShop(req.body || {});
  if (!shan_shop.name || !shan_shop.categoryId || !shan_shop.address) {
    shan_fail(res, 400, '商家名称、分类与地址不能为空');
    return;
  }
  try {
    const [shan_result] = await shanPool.query(
      `INSERT INTO shan_shops (category_id, name, image, rating, monthly_sales, delivery_time, delivery_fee, min_order, notice, address, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [shan_shop.categoryId, shan_shop.name, shan_shop.image, shan_shop.rating, shan_shop.monthlySales,
        shan_shop.deliveryTime, shan_shop.deliveryFee, shan_shop.minOrder, shan_shop.notice, shan_shop.address, shan_shop.status]
    );
    shan_ok(res, { id: shan_result.insertId }, '新增商家成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_updateShop(req, res, next) {
  const shan_id = parseInt(req.params.id, 10);
  const shan_shop = shan_pickShop(req.body || {});
  if (!shan_id || !shan_shop.name || !shan_shop.categoryId) {
    shan_fail(res, 400, '商家 ID、名称与分类不能为空');
    return;
  }
  try {
    const [shan_result] = await shanPool.query(
      `UPDATE shan_shops SET category_id = ?, name = ?, image = ?, rating = ?, monthly_sales = ?,
              delivery_time = ?, delivery_fee = ?, min_order = ?, notice = ?, address = ?, status = ?
        WHERE id = ?`,
      [shan_shop.categoryId, shan_shop.name, shan_shop.image, shan_shop.rating, shan_shop.monthlySales,
        shan_shop.deliveryTime, shan_shop.deliveryFee, shan_shop.minOrder, shan_shop.notice, shan_shop.address,
        shan_shop.status, shan_id]
    );
    if (!shan_result.affectedRows) {
      shan_fail(res, 404, '商家不存在');
      return;
    }
    shan_ok(res, { id: shan_id }, '修改商家成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_deleteShop(req, res, next) {
  const shan_id = parseInt(req.params.id, 10);
  if (!shan_id) {
    shan_fail(res, 400, '商家 ID 不合法');
    return;
  }
  try {
    const [shan_orders] = await shanPool.query('SELECT COUNT(*) AS total FROM shan_orders WHERE shop_id = ?', [shan_id]);
    if (shan_orders[0].total > 0) {
      shan_fail(res, 400, '该商家存在历史订单，无法删除');
      return;
    }
    const [shan_result] = await shanPool.query('DELETE FROM shan_shops WHERE id = ?', [shan_id]);
    if (!shan_result.affectedRows) {
      shan_fail(res, 404, '商家不存在');
      return;
    }
    shan_ok(res, { id: shan_id }, '删除商家成功');
  } catch (shanError) {
    next(shanError);
  }
}

/* ---------------- 菜品管理 ---------------- */

async function shan_adminDishes(req, res, next) {
  const { shan_page, shan_size, shan_offset } = shan_pageParams(req.query);
  const shan_kw = String(req.query.kw || '').trim();
  const shan_shopId = parseInt(req.query.shopId, 10) || 0;
  const shan_where = ['1 = 1'];
  const shan_params = [];
  if (shan_kw) {
    shan_where.push('d.name LIKE ?');
    shan_params.push('%' + shan_kw + '%');
  }
  if (shan_shopId > 0) {
    shan_where.push('d.shop_id = ?');
    shan_params.push(shan_shopId);
  }
  try {
    const [shan_countRows] = await shanPool.query(
      `SELECT COUNT(*) AS total FROM shan_dishes d WHERE ${shan_where.join(' AND ')}`,
      shan_params
    );
    const [shan_rows] = await shanPool.query(
      `SELECT d.*, s.name AS shop_name
         FROM shan_dishes d LEFT JOIN shan_shops s ON d.shop_id = s.id
        WHERE ${shan_where.join(' AND ')}
        ORDER BY d.id DESC LIMIT ? OFFSET ?`,
      [...shan_params, shan_size, shan_offset]
    );
    shan_list(res, shan_rows, shan_countRows[0].total, shan_page, shan_size);
  } catch (shanError) {
    next(shanError);
  }
}

function shan_pickDish(body) {
  return {
    shopId: parseInt(body.shopId, 10) || 0,
    name: String(body.name || '').trim(),
    image: String(body.image || '').trim() || '/images/shan_dish_1.jpg',
    price: Number(body.price) || 0,
    description: String(body.description || '').trim(),
    sales: parseInt(body.sales, 10) || 0,
    status: String(body.status) === '0' ? 0 : 1
  };
}

async function shan_createDish(req, res, next) {
  const shan_dish = shan_pickDish(req.body || {});
  if (!shan_dish.name || !shan_dish.shopId || shan_dish.price <= 0) {
    shan_fail(res, 400, '菜品名称、所属商家与价格（大于 0）不能为空');
    return;
  }
  try {
    const [shan_result] = await shanPool.query(
      `INSERT INTO shan_dishes (shop_id, name, image, price, description, sales, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [shan_dish.shopId, shan_dish.name, shan_dish.image, shan_dish.price, shan_dish.description, shan_dish.sales, shan_dish.status]
    );
    shan_ok(res, { id: shan_result.insertId }, '新增菜品成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_updateDish(req, res, next) {
  const shan_id = parseInt(req.params.id, 10);
  const shan_dish = shan_pickDish(req.body || {});
  if (!shan_id || !shan_dish.name || shan_dish.price <= 0) {
    shan_fail(res, 400, '菜品 ID、名称与价格（大于 0）不能为空');
    return;
  }
  try {
    const [shan_result] = await shanPool.query(
      `UPDATE shan_dishes SET shop_id = ?, name = ?, image = ?, price = ?, description = ?, sales = ?, status = ?
        WHERE id = ?`,
      [shan_dish.shopId, shan_dish.name, shan_dish.image, shan_dish.price, shan_dish.description,
        shan_dish.sales, shan_dish.status, shan_id]
    );
    if (!shan_result.affectedRows) {
      shan_fail(res, 404, '菜品不存在');
      return;
    }
    shan_ok(res, { id: shan_id }, '修改菜品成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_deleteDish(req, res, next) {
  const shan_id = parseInt(req.params.id, 10);
  if (!shan_id) {
    shan_fail(res, 400, '菜品 ID 不合法');
    return;
  }
  try {
    const [shan_items] = await shanPool.query('SELECT COUNT(*) AS total FROM shan_order_items WHERE dish_id = ?', [shan_id]);
    if (shan_items[0].total > 0) {
      shan_fail(res, 400, '该菜品存在历史订单，无法删除');
      return;
    }
    const [shan_result] = await shanPool.query('DELETE FROM shan_dishes WHERE id = ?', [shan_id]);
    if (!shan_result.affectedRows) {
      shan_fail(res, 404, '菜品不存在');
      return;
    }
    shan_ok(res, { id: shan_id }, '删除菜品成功');
  } catch (shanError) {
    next(shanError);
  }
}

/* ---------------- 用户管理 ---------------- */

async function shan_adminUsers(req, res, next) {
  const { shan_page, shan_size, shan_offset } = shan_pageParams(req.query);
  const shan_kw = String(req.query.kw || '').trim();
  const shan_where = ['1 = 1'];
  const shan_params = [];
  if (shan_kw) {
    shan_where.push('(username LIKE ? OR phone LIKE ?)');
    shan_params.push('%' + shan_kw + '%', '%' + shan_kw + '%');
  }
  try {
    const [shan_countRows] = await shanPool.query(
      `SELECT COUNT(*) AS total FROM shan_users WHERE ${shan_where.join(' AND ')}`,
      shan_params
    );
    const [shan_rows] = await shanPool.query(
      `SELECT id, username, phone, role, avatar, created_at FROM shan_users
        WHERE ${shan_where.join(' AND ')}
        ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...shan_params, shan_size, shan_offset]
    );
    shan_list(res, shan_rows, shan_countRows[0].total, shan_page, shan_size);
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_createUser(req, res, next) {
  const shan_body = req.body || {};
  const shan_username = String(shan_body.username || '').trim();
  const shan_phone = String(shan_body.phone || '').trim();
  const shan_password = String(shan_body.password || '123456');
  const shan_role = String(shan_body.role) === 'admin' ? 'admin' : 'user';

  if (!/^[A-Za-z0-9_]{3,20}$/.test(shan_username)) {
    shan_fail(res, 400, '用户名需为 3-20 位字母、数字或下划线');
    return;
  }
  if (!/^1[3-9]\d{9}$/.test(shan_phone)) {
    shan_fail(res, 400, '请输入正确的 11 位手机号');
    return;
  }
  if (shan_password.length < 6) {
    shan_fail(res, 400, '密码不能少于 6 位');
    return;
  }

  try {
    const [shan_exists] = await shanPool.query('SELECT id FROM shan_users WHERE username = ?', [shan_username]);
    if (shan_exists.length) {
      shan_fail(res, 400, '用户名已存在');
      return;
    }
    const shan_hash = await bcrypt.hash(shan_password, 10);
    const [shan_result] = await shanPool.query(
      'INSERT INTO shan_users (username, password, phone, role, avatar) VALUES (?, ?, ?, ?, ?)',
      [shan_username, shan_hash, shan_phone, shan_role, '']
    );
    shan_ok(res, { id: shan_result.insertId }, '新增用户成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_updateUser(req, res, next) {
  const shan_id = parseInt(req.params.id, 10);
  const shan_body = req.body || {};
  const shan_username = String(shan_body.username || '').trim();
  const shan_phone = String(shan_body.phone || '').trim();
  const shan_role = String(shan_body.role) === 'admin' ? 'admin' : 'user';
  const shan_password = String(shan_body.password || '');

  if (!shan_id || !/^[A-Za-z0-9_]{3,20}$/.test(shan_username)) {
    shan_fail(res, 400, '用户 ID 与用户名（3-20 位）不能为空');
    return;
  }
  if (!/^1[3-9]\d{9}$/.test(shan_phone)) {
    shan_fail(res, 400, '请输入正确的 11 位手机号');
    return;
  }
  try {
    const [shan_exists] = await shanPool.query('SELECT id FROM shan_users WHERE username = ? AND id <> ?', [shan_username, shan_id]);
    if (shan_exists.length) {
      shan_fail(res, 400, '用户名已被其他账号使用');
      return;
    }

    if (shan_password) {
      if (shan_password.length < 6) {
        shan_fail(res, 400, '密码不能少于 6 位');
        return;
      }
      const shan_hash = await bcrypt.hash(shan_password, 10);
      await shanPool.query(
        'UPDATE shan_users SET username = ?, phone = ?, role = ?, password = ? WHERE id = ?',
        [shan_username, shan_phone, shan_role, shan_hash, shan_id]
      );
    } else {
      await shanPool.query(
        'UPDATE shan_users SET username = ?, phone = ?, role = ? WHERE id = ?',
        [shan_username, shan_phone, shan_role, shan_id]
      );
    }
    shan_ok(res, { id: shan_id }, '修改用户成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_deleteUser(req, res, next) {
  const shan_id = parseInt(req.params.id, 10);
  if (!shan_id) {
    shan_fail(res, 400, '用户 ID 不合法');
    return;
  }
  if (shan_id === req.shan_user.id) {
    shan_fail(res, 400, '不能删除当前登录的管理员账号');
    return;
  }
  try {
    const [shan_orders] = await shanPool.query('SELECT COUNT(*) AS total FROM shan_orders WHERE user_id = ?', [shan_id]);
    if (shan_orders[0].total > 0) {
      shan_fail(res, 400, '该用户存在历史订单，无法删除');
      return;
    }
    const [shan_result] = await shanPool.query('DELETE FROM shan_users WHERE id = ?', [shan_id]);
    if (!shan_result.affectedRows) {
      shan_fail(res, 404, '用户不存在');
      return;
    }
    shan_ok(res, { id: shan_id }, '删除用户成功');
  } catch (shanError) {
    next(shanError);
  }
}

/* ---------------- 仪表盘统计 ---------------- */

async function shan_statOverview(req, res, next) {
  try {
    const [[shan_userCount]] = await shanPool.query('SELECT COUNT(*) AS total FROM shan_users');
    const [[shan_shopCount]] = await shanPool.query('SELECT COUNT(*) AS total FROM shan_shops');
    const [[shan_dishCount]] = await shanPool.query('SELECT COUNT(*) AS total FROM shan_dishes');
    const [[shan_orderCount]] = await shanPool.query('SELECT COUNT(*) AS total FROM shan_orders');
    const [[shan_amountRow]] = await shanPool.query(
      "SELECT IFNULL(SUM(total_amount), 0) AS total FROM shan_orders WHERE status <> 'cancelled'"
    );

    const [shan_categoryStats] = await shanPool.query(
      `SELECT c.name, COUNT(s.id) AS total
         FROM shan_categories c LEFT JOIN shan_shops s ON s.category_id = c.id
        GROUP BY c.id, c.name ORDER BY c.sort ASC`
    );
    const [shan_orderStatus] = await shanPool.query(
      'SELECT status, COUNT(*) AS total FROM shan_orders GROUP BY status'
    );

    const [shan_recentRows] = await shanPool.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS total
         FROM shan_orders
        WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
        GROUP BY day ORDER BY day ASC`
    );

    const shan_recent = [];
    for (let shan_i = 6; shan_i >= 0; shan_i -= 1) {
      const shan_day = new Date(Date.now() - shan_i * 86400000);
      const shan_key = shan_day.getFullYear() + '-' +
        String(shan_day.getMonth() + 1).padStart(2, '0') + '-' +
        String(shan_day.getDate()).padStart(2, '0');
      const shan_found = shan_recentRows.find((item) => item.day === shan_key);
      shan_recent.push({ day: shan_key, total: shan_found ? shan_found.total : 0 });
    }

    shan_ok(res, {
      counts: {
        users: shan_userCount.total,
        shops: shan_shopCount.total,
        dishes: shan_dishCount.total,
        orders: shan_orderCount.total,
        amount: Number(shan_amountRow.total)
      },
      categoryStats: shan_categoryStats,
      orderStatus: shan_orderStatus,
      recentOrders: shan_recent
    }, '获取统计数据成功');
  } catch (shanError) {
    next(shanError);
  }
}

module.exports = {
  shan_adminShops,
  shan_createShop,
  shan_updateShop,
  shan_deleteShop,
  shan_adminDishes,
  shan_createDish,
  shan_updateDish,
  shan_deleteDish,
  shan_adminUsers,
  shan_createUser,
  shan_updateUser,
  shan_deleteUser,
  shan_statOverview
};
