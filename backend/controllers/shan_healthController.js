/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-11-30
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：健康检查控制器，用于确认服务与数据库连接状态。
 */
'use strict';

const shanPool = require('../config/shan_db');

async function shan_getHealth(req, res) {
  const shanData = {
    service: 'healthy',
    port: 9307,
    database: 'unknown',
    time: new Date().toISOString()
  };

  try {
    await shanPool.query('SELECT 1');
    shanData.database = 'connected';
  } catch (shanError) {
    shanData.database = 'disconnected';
    console.error('[shan_health] 数据库连接失败：', shanError.message);
  }

  res.json({ code: 0, msg: '服务运行正常', data: shanData });
}

module.exports = { shan_getHealth };
