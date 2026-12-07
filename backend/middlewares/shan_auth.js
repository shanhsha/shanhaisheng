/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：JWT 鉴权中间件，包含登录校验与管理员校验。
 */
'use strict';

const path = require('path');
const jwt = require('jsonwebtoken');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const shan_secret = process.env.JWT_SECRET || 'shan_meituan_secret';

function shan_signToken(shan_user) {
  return jwt.sign(
    { id: shan_user.id, username: shan_user.username, role: shan_user.role },
    shan_secret,
    { expiresIn: '7d' }
  );
}

function shan_parseToken(req) {
  const shan_header = req.headers.authorization || '';
  if (!shan_header.startsWith('Bearer ')) {
    return null;
  }
  try {
    return jwt.verify(shan_header.slice(7).trim(), shan_secret);
  } catch (shanError) {
    return null;
  }
}

function shan_authRequired(req, res, next) {
  const shan_user = shan_parseToken(req);
  if (!shan_user) {
    res.status(401).json({ code: 401, msg: '未登录或登录已失效', data: null });
    return;
  }
  req.shan_user = shan_user;
  next();
}

function shan_adminRequired(req, res, next) {
  const shan_user = shan_parseToken(req);
  if (!shan_user) {
    res.status(401).json({ code: 401, msg: '未登录或登录已失效', data: null });
    return;
  }
  if (shan_user.role !== 'admin') {
    res.status(403).json({ code: 403, msg: '无管理员权限', data: null });
    return;
  }
  req.shan_user = shan_user;
  next();
}

function shan_optionalAuth(req, res, next) {
  req.shan_user = shan_parseToken(req);
  next();
}

module.exports = { shan_signToken, shan_authRequired, shan_adminRequired, shan_optionalAuth };
