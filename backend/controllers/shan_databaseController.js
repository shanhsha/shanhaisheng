/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-11-30
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试控制器，使用页面提交的账号密码连接 MySQL 并返回结果。
 */
'use strict';

const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

function shan_buildErrorMessage(shanError) {
  switch (shanError.code) {
    case 'ER_ACCESS_DENIED_ERROR':
      return '用户名或密码错误，请检查后重试';
    case 'ER_BAD_DB_ERROR':
      return '目标数据库不存在，请先在 MySQL 中创建';
    case 'ECONNREFUSED':
      return '无法连接到 MySQL 服务，请确认 MySQL 已启动';
    case 'ENOTFOUND':
      return '数据库主机地址无法解析，请检查主机配置';
    default:
      return '数据库连接失败：' + shanError.message;
  }
}

async function shan_testDatabase(req, res) {
  const shan_body = req.body || {};
  const shan_user = String(shan_body.shan_username || '').trim();
  const shan_password = String(shan_body.shan_password || '');

  if (!shan_user || !shan_password) {
    res.status(400).json({ code: 400, msg: '请输入数据库用户名和密码', data: null });
    return;
  }

  const shan_host = process.env.DB_HOST || 'localhost';
  const shan_database = process.env.DB_NAME;
  const shan_startedAt = Date.now();
  let shan_connection = null;

  try {
    shan_connection = await mysql.createConnection({
      host: shan_host,
      user: shan_user,
      password: shan_password,
      database: shan_database,
      charset: 'utf8mb4',
      connectTimeout: 8000,
      allowPublicKeyRetrieval: true
    });

    const [shan_versionRows] = await shan_connection.query('SELECT VERSION() AS version');
    const [shan_tableRows] = await shan_connection.query(
      'SELECT COUNT(*) AS total FROM information_schema.tables WHERE table_schema = ?',
      [shan_database]
    );

    const shan_data = {
      host: shan_host,
      database: shan_database,
      user: shan_user,
      serverVersion: shan_versionRows[0].version,
      tableCount: shan_tableRows[0].total,
      elapsedMs: Date.now() - shan_startedAt
    };

    console.log('[shan_database] 连接成功：', shan_user + '@' + shan_host + '/' + shan_database);
    res.json({ code: 0, msg: '数据库连接成功', data: shan_data });
  } catch (shanError) {
    console.error('[shan_database] 连接失败：', shanError.code, shanError.message);
    res.json({ code: 1, msg: shan_buildErrorMessage(shanError), data: null });
  } finally {
    if (shan_connection) {
      try {
        await shan_connection.end();
      } catch (shanCloseError) {
        console.error('[shan_database] 关闭连接失败：', shanCloseError.message);
      }
    }
  }
}

module.exports = { shan_testDatabase };
