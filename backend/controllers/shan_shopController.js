/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：公共数据控制器，提供分类、商家列表、商家详情、菜品与搜索接口。
 */
'use strict';

const shanPool = require('../config/shan_db');
const { shan_ok, shan_list, shan_fail, shan_pageParams } = require('../utils/shan_response');

async function shan_getCategories(req, res, next) {
  try {
    const [shan_rows] = await shanPool.query('SELECT id, name, icon, sort FROM shan_categories ORDER BY sort ASC, id ASC');
    shan_ok(res, shan_rows, '获取分类成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_getShops(req, res, next) {
  const { shan_page, shan_size, shan_offset } = shan_pageParams(req.query);
  const shan_categoryId = parseInt(req.query.categoryId, 10) || 0;
  const shan_kw = String(req.query.kw || '').trim();
  const shan_sort = String(req.query.sort || 'default');

  const shan_where = ['s.status = 1'];
  const shan_params = [];

  if (shan_categoryId > 0) {
    shan_where.push('s.category_id = ?');
    shan_params.push(shan_categoryId);
  }
  if (shan_kw) {
    shan_where.push('(s.name LIKE ? OR s.address LIKE ?)');
    shan_params.push('%' + shan_kw + '%', '%' + shan_kw + '%');
  }

  const shan_sortMap = {
    default: 's.rating DESC, s.monthly_sales DESC',
    rating: 's.rating DESC, s.monthly_sales DESC',
    sales: 's.monthly_sales DESC, s.rating DESC',
    delivery: 's.delivery_time ASC, s.rating DESC',
    price: 's.min_order ASC, s.rating DESC'
  };
  const shan_orderBy = shan_sortMap[shan_sort] || shan_sortMap.default;
  const shan_whereSql = 'WHERE ' + shan_where.join(' AND ');

  try {
    const [shan_countRows] = await shanPool.query(
      `SELECT COUNT(*) AS total FROM shan_shops s ${shan_whereSql}`,
      shan_params
    );
    const [shan_rows] = await shanPool.query(
      `SELECT s.*, c.name AS category_name
         FROM shan_shops s
         LEFT JOIN shan_categories c ON s.category_id = c.id
         ${shan_whereSql}
         ORDER BY ${shan_orderBy}
         LIMIT ? OFFSET ?`,
      [...shan_params, shan_size, shan_offset]
    );
    shan_list(res, shan_rows, shan_countRows[0].total, shan_page, shan_size, '获取商家列表成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_getShopDetail(req, res, next) {
  const shan_id = parseInt(req.params.id, 10);
  if (!shan_id) {
    shan_fail(res, 400, '商家 ID 不合法');
    return;
  }
  try {
    const [shan_rows] = await shanPool.query(
      `SELECT s.*, c.name AS category_name
         FROM shan_shops s
         LEFT JOIN shan_categories c ON s.category_id = c.id
        WHERE s.id = ?`,
      [shan_id]
    );
    if (!shan_rows.length) {
      shan_fail(res, 404, '商家不存在');
      return;
    }

    const [shan_dishRows] = await shanPool.query(
      'SELECT * FROM shan_dishes WHERE shop_id = ? AND status = 1 ORDER BY sales DESC',
      [shan_id]
    );

    shan_ok(res, { ...shan_rows[0], dishes: shan_dishRows }, '获取商家详情成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_getShopDishes(req, res, next) {
  const shan_id = parseInt(req.params.id, 10);
  if (!shan_id) {
    shan_fail(res, 400, '商家 ID 不合法');
    return;
  }
  try {
    const [shan_rows] = await shanPool.query(
      'SELECT * FROM shan_dishes WHERE shop_id = ? AND status = 1 ORDER BY sales DESC',
      [shan_id]
    );
    const shan_hot = shan_rows.filter((item) => item.sales >= 500);
    shan_ok(res, { list: shan_rows, hot: shan_hot }, '获取商家菜品成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_getDishDetail(req, res, next) {
  const shan_id = parseInt(req.params.id, 10);
  if (!shan_id) {
    shan_fail(res, 400, '菜品 ID 不合法');
    return;
  }
  try {
    const [shan_rows] = await shanPool.query(
      `SELECT d.*, s.name AS shop_name, s.delivery_time, s.delivery_fee
         FROM shan_dishes d
         LEFT JOIN shan_shops s ON d.shop_id = s.id
        WHERE d.id = ?`,
      [shan_id]
    );
    if (!shan_rows.length) {
      shan_fail(res, 404, '菜品不存在');
      return;
    }
    shan_ok(res, shan_rows[0], '获取菜品详情成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_search(req, res, next) {
  const { shan_page, shan_size, shan_offset } = shan_pageParams(req.query);
  const shan_kw = String(req.query.kw || '').trim();
  if (!shan_kw) {
    shan_list(res, [], 0, shan_page, shan_size, '请输入搜索关键词');
    return;
  }

  try {
    const shan_like = '%' + shan_kw + '%';
    const [shan_countRows] = await shanPool.query(
      `SELECT COUNT(*) AS total FROM shan_shops s
        WHERE s.status = 1 AND (s.name LIKE ? OR s.address LIKE ? OR EXISTS (
          SELECT 1 FROM shan_dishes d WHERE d.shop_id = s.id AND d.name LIKE ?
        ))`,
      [shan_like, shan_like, shan_like]
    );
    const [shan_rows] = await shanPool.query(
      `SELECT s.*, c.name AS category_name
         FROM shan_shops s
         LEFT JOIN shan_categories c ON s.category_id = c.id
        WHERE s.status = 1 AND (s.name LIKE ? OR s.address LIKE ? OR EXISTS (
          SELECT 1 FROM shan_dishes d WHERE d.shop_id = s.id AND d.name LIKE ?
        ))
        ORDER BY s.rating DESC
        LIMIT ? OFFSET ?`,
      [shan_like, shan_like, shan_like, shan_size, shan_offset]
    );
    const [shan_dishRows] = await shanPool.query(
      `SELECT d.id, d.name, d.price, d.image, d.shop_id, s.name AS shop_name
         FROM shan_dishes d
         LEFT JOIN shan_shops s ON d.shop_id = s.id
        WHERE d.status = 1 AND d.name LIKE ?
        ORDER BY d.sales DESC
        LIMIT 6`,
      [shan_like]
    );

    shan_ok(res, {
      total: shan_countRows[0].total,
      page: shan_page,
      size: shan_size,
      list: shan_rows,
      dishes: shan_dishRows
    }, '搜索成功');
  } catch (shanError) {
    next(shanError);
  }
}

module.exports = {
  shan_getCategories,
  shan_getShops,
  shan_getShopDetail,
  shan_getShopDishes,
  shan_getDishDetail,
  shan_search
};
