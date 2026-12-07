/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：统一响应格式工具，所有接口返回 { code, msg, data }。
 */
'use strict';

function shan_ok(res, data = null, msg = '操作成功') {
  res.json({ code: 0, msg, data });
}

function shan_list(res, list, total, page, size, msg = '查询成功') {
  shan_ok(res, { total, page, size, list }, msg);
}

function shan_fail(res, status, msg, code) {
  res.status(status).json({ code: code || status, msg, data: null });
}

function shan_num(value, fallback = 0) {
  const shan_n = Number(value);
  return Number.isFinite(shan_n) ? shan_n : fallback;
}

function shan_pageParams(query) {
  let shan_page = parseInt(query.page, 10);
  let shan_size = parseInt(query.size, 10);
  if (!Number.isFinite(shan_page) || shan_page < 1) shan_page = 1;
  if (!Number.isFinite(shan_size) || shan_size < 1) shan_size = 10;
  if (shan_size > 50) shan_size = 50;
  return { shan_page, shan_size, shan_offset: (shan_page - 1) * shan_size };
}

module.exports = { shan_ok, shan_list, shan_fail, shan_num, shan_pageParams };
