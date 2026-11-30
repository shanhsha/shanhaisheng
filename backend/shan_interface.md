# 接口记录

> 姓名：单海晟　学号：24001010307　大模型：DeepSeek-V4.1-Flash
> 说明：记录每次创建或修改的接口，追加写入。

## 2026-11-30 14:23

### GET /api/health

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "service": "healthy",
    "port": 9307,
    "database": "connected",
    "time": "2026-11-30T06:23:00.000Z"
  }
}
```

- 说明：检查服务运行状态与 MySQL 连接状态；数据库不可用时 `data.database` 为 `disconnected`，接口本身仍返回 `code: 0`。
- 修改时间：2026-11-30 14:23
