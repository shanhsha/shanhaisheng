/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：登录注册控制器，密码使用 bcrypt 加密，登录成功后返回 JWT。
 */
'use strict';

const bcrypt = require('bcryptjs');
const shanPool = require('../config/shan_db');
const { shan_ok, shan_fail } = require('../utils/shan_response');
const { shan_signToken } = require('../middlewares/shan_auth');

const shan_usernameReg = /^[A-Za-z0-9_]{3,20}$/;
const shan_passwordReg = /^[A-Za-z0-9_!@#$%^&*.]{6,20}$/;
const shan_phoneReg = /^1[3-9]\d{9}$/;

function shan_publicUser(shan_row) {
  return {
    id: shan_row.id,
    username: shan_row.username,
    phone: shan_row.phone,
    role: shan_row.role,
    avatar: shan_row.avatar,
    created_at: shan_row.created_at
  };
}

async function shan_register(req, res, next) {
  const shan_body = req.body || {};
  const shan_username = String(shan_body.username || '').trim();
  const shan_password = String(shan_body.password || '');
  const shan_phone = String(shan_body.phone || '').trim();

  if (!shan_usernameReg.test(shan_username)) {
    shan_fail(res, 400, '用户名需为 3-20 位字母、数字或下划线');
    return;
  }
  if (!shan_passwordReg.test(shan_password)) {
    shan_fail(res, 400, '密码需为 6-20 位字母、数字或符号');
    return;
  }
  if (!shan_phoneReg.test(shan_phone)) {
    shan_fail(res, 400, '请输入正确的 11 位手机号');
    return;
  }

  try {
    const [shan_exists] = await shanPool.query('SELECT id FROM shan_users WHERE username = ?', [shan_username]);
    if (shan_exists.length) {
      shan_fail(res, 400, '用户名已被注册');
      return;
    }

    const shan_hash = await bcrypt.hash(shan_password, 10);
    const [shan_result] = await shanPool.query(
      'INSERT INTO shan_users (username, password, phone, role, avatar) VALUES (?, ?, ?, ?, ?)',
      [shan_username, shan_hash, shan_phone, 'user', '']
    );

    const shan_user = { id: shan_result.insertId, username: shan_username, phone: shan_phone, role: 'user', avatar: '' };
    const shan_token = shan_signToken(shan_user);
    console.log('[shan_auth] 注册成功：', shan_username);
    shan_ok(res, { token: shan_token, user: shan_user }, '注册成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_adminRegister(req, res, next) {
  const shan_body = req.body || {};
  const shan_username = String(shan_body.username || '').trim();
  const shan_password = String(shan_body.password || '');
  const shan_phone = String(shan_body.phone || '').trim();
  const shan_code = String(shan_body.adminCode || '').trim();
  const shan_expected = process.env.SHAN_ADMIN_CODE || 'shan-admin-2026';

  if (shan_code !== shan_expected) {
    shan_fail(res, 403, '管理员邀请码错误');
    return;
  }
  if (!shan_usernameReg.test(shan_username)) {
    shan_fail(res, 400, '用户名需为 3-20 位字母、数字或下划线');
    return;
  }
  if (!shan_passwordReg.test(shan_password)) {
    shan_fail(res, 400, '密码需为 6-20 位字母、数字或符号');
    return;
  }
  if (!shan_phoneReg.test(shan_phone)) {
    shan_fail(res, 400, '请输入正确的 11 位手机号');
    return;
  }

  try {
    const [shan_exists] = await shanPool.query('SELECT id FROM shan_users WHERE username = ?', [shan_username]);
    if (shan_exists.length) {
      shan_fail(res, 400, '用户名已被注册');
      return;
    }

    const shan_hash = await bcrypt.hash(shan_password, 10);
    const [shan_result] = await shanPool.query(
      'INSERT INTO shan_users (username, password, phone, role, avatar) VALUES (?, ?, ?, ?, ?)',
      [shan_username, shan_hash, shan_phone, 'admin', '']
    );

    const shan_user = { id: shan_result.insertId, username: shan_username, phone: shan_phone, role: 'admin', avatar: '' };
    const shan_token = shan_signToken(shan_user);
    console.log('[shan_auth] 管理员注册成功：', shan_username);
    shan_ok(res, { token: shan_token, user: shan_user }, '管理员注册成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_login(req, res, next) {
  const shan_body = req.body || {};
  const shan_username = String(shan_body.username || '').trim();
  const shan_password = String(shan_body.password || '');

  if (!shan_username || !shan_password) {
    shan_fail(res, 400, '请输入用户名和密码');
    return;
  }

  try {
    const [shan_rows] = await shanPool.query('SELECT * FROM shan_users WHERE username = ?', [shan_username]);
    if (!shan_rows.length) {
      shan_fail(res, 400, '用户名或密码错误');
      return;
    }

    const shan_row = shan_rows[0];
    const shan_matched = await bcrypt.compare(shan_password, shan_row.password);
    if (!shan_matched) {
      shan_fail(res, 400, '用户名或密码错误');
      return;
    }

    const shan_user = shan_publicUser(shan_row);
    const shan_token = shan_signToken(shan_user);
    console.log('[shan_auth] 登录成功：', shan_username, shan_row.role);
    shan_ok(res, { token: shan_token, user: shan_user }, '登录成功');
  } catch (shanError) {
    next(shanError);
  }
}

async function shan_me(req, res, next) {
  try {
    const [shan_rows] = await shanPool.query('SELECT * FROM shan_users WHERE id = ?', [req.shan_user.id]);
    if (!shan_rows.length) {
      shan_fail(res, 401, '用户不存在或登录已失效');
      return;
    }
    shan_ok(res, shan_publicUser(shan_rows[0]), '获取成功');
  } catch (shanError) {
    next(shanError);
  }
}

module.exports = { shan_register, shan_adminRegister, shan_login, shan_me };
