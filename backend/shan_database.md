# 数据库记录

> 姓名：单海晟　学号：24001010307　大模型：DeepSeek-V4.1-Flash
> 说明：按执行顺序追加建库、建表、改表与测试数据 SQL，仅凭本文件即可在新机器上完整重建数据库。

## 2026-11-30 14:23　创建数据库

```sql
CREATE DATABASE IF NOT EXISTS shan_portfolio
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

- 连接配置：`backend/.env` 中的 `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`（`DB_NAME=shan_portfolio`）
- 当前尚未建表。
