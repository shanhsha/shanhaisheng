/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-07
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：MySQL 连接池配置，凭据统一从 backend/.env 或云平台环境变量读取。
 */
'use strict';

const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// 云数据库（如 TiDB Cloud、Aiven）通常要求 TLS，本地 MySQL 默认关闭
const shan_sslEnabled = String(process.env.DB_SSL || '').toLowerCase() === 'true';

const shanPool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true,
  ssl: shan_sslEnabled ? { minVersion: 'TLSv1.2' } : undefined
});

module.exports = shanPool;
