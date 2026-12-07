/**
 * 姓名：单海晟
 * 学号：24001010307
 * 时间：2026-12-03
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：读取 backend/shan_database.md 中的 SQL 代码块并按顺序执行，实现一键重建数据库。
 */
'use strict';

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

async function shan_main() {
  const shan_mdPath = path.join(__dirname, '..', 'shan_database.md');
  const shan_md = fs.readFileSync(shan_mdPath, 'utf8');
  const shan_blocks = [...shan_md.matchAll(/```sql\r?\n([\s\S]*?)```/g)].map((item) => item[1].trim());

  if (!shan_blocks.length) {
    throw new Error('shan_database.md 中未找到 SQL 代码块');
  }

  const shan_connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    charset: 'utf8mb4',
    multipleStatements: true,
    allowPublicKeyRetrieval: true,
    ssl: String(process.env.DB_SSL || '').toLowerCase() === 'true' ? { minVersion: 'TLSv1.2' } : undefined
  });

  try {
    for (let shan_i = 0; shan_i < shan_blocks.length; shan_i += 1) {
      console.log(`[shan_init_db] 执行第 ${shan_i + 1} 个 SQL 代码块...`);
      await shan_connection.query(shan_blocks[shan_i]);
    }

    const shan_tables = ['shan_users', 'shan_categories', 'shan_shops', 'shan_dishes', 'shan_orders', 'shan_order_items', 'shan_favorites'];
    for (const shan_table of shan_tables) {
      const [shan_rows] = await shan_connection.query(`SELECT COUNT(*) AS total FROM ${shan_table}`);
      console.log(`[shan_init_db] ${shan_table} 数据量：${shan_rows[0].total}`);
    }
    console.log('[shan_init_db] 数据库重建完成');
  } finally {
    await shan_connection.end();
  }
}

shan_main().catch((shanError) => {
  console.error('[shan_init_db] 执行失败：', shanError.code, shanError.sqlMessage || shanError.message);
  process.exit(1);
});
