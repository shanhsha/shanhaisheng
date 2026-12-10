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

## 2026-11-30 14:33

### POST /api/database/test

- 接口路径：`/api/database/test`
- HTTP 方法：`POST`
- 请求参数（`application/json`）：

| 参数 | 类型 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- | --- |
| shan_username | string | 是 | MySQL 用户名 | `"root"` |
| shan_password | string | 是 | MySQL 密码 | `"******"` |

- 请求示例：

```json
{
  "shan_username": "root",
  "shan_password": "******"
}
```

- 成功响应：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "host": "localhost",
    "database": "shan_portfolio",
    "user": "root",
    "serverVersion": "8.4.0",
    "tableCount": 0,
    "elapsedMs": 37
  }
}
```

- 失败响应（账号密码错误 / 数据库异常，HTTP 200，`code` 非 0）：

```json
{
  "code": 1,
  "msg": "用户名或密码错误，请检查后重试",
  "data": null
}
```

- 参数缺失响应（HTTP 400）：

```json
{
  "code": 400,
  "msg": "请输入数据库用户名和密码",
  "data": null
}
```

- 说明：主机与数据库名取自 `backend/.env`，仅使用页面提交的用户名、密码建立临时连接，查询 MySQL 版本与目标库表数量后立即关闭连接，不保存密码。
- 修改时间：2026-11-30 14:33

## 2026-12-03 12:00　美团业务接口

> 统一响应：`{ "code": 0, "msg": "提示信息", "data": {...} }`；`code=0` 成功，非 0 失败。
> 认证方式：请求头 `Authorization: Bearer <token>`，JWT 有效期 7 天。

### POST /api/auth/register

- 请求参数（JSON）：`username`（3-20 位字母数字下划线）、`password`（6-20 位）、`phone`（11 位手机号）
- 请求示例：`{"username":"newuser","password":"123456","phone":"13800001234"}`
- 成功响应示例：

```json
{ "code": 0, "msg": "注册成功", "data": { "token": "eyJhbGciOi...", "user": { "id": 10, "username": "newuser", "phone": "13800001234", "role": "user", "avatar": "" } } }
```

- 失败响应：HTTP 400，`{"code":400,"msg":"用户名已被注册","data":null}`
- 修改时间：2026-12-03 12:00

### POST /api/auth/login

- 请求参数：`username`、`password`
- 请求示例：`{"username":"admin","password":"admin123"}`
- 成功响应示例：

```json
{ "code": 0, "msg": "登录成功", "data": { "token": "eyJhbGciOi...", "user": { "id": 1, "username": "admin", "phone": "13800000000", "role": "admin", "avatar": "" } } }
```

- 失败响应：HTTP 400，`{"code":400,"msg":"用户名或密码错误","data":null}`
- 修改时间：2026-12-03 12:00

### GET /api/auth/me

- 请求参数：无（需 token）
- 成功响应示例：`{"code":0,"msg":"获取成功","data":{"id":2,"username":"shanhs","phone":"13800000001","role":"user","avatar":""}}`
- 未登录响应：HTTP 401，`{"code":401,"msg":"未登录或登录已失效","data":null}`
- 修改时间：2026-12-03 12:00

### GET /api/categories

- 请求参数：无
- 成功响应示例：

```json
{ "code": 0, "msg": "获取分类成功", "data": [ { "id": 1, "name": "汉堡炸鸡", "icon": "burger", "sort": 1 } ] }
```

- 修改时间：2026-12-03 12:00

### GET /api/shops

- 请求参数（query）：`page` 页码（默认 1）、`size` 每页条数（默认 10，最大 50）、`categoryId` 分类 ID、`sort` 排序（default/rating/sales/delivery/price）、`kw` 关键词
- 请求示例：`/api/shops?page=1&size=6&categoryId=3&sort=sales&kw=麦当劳`
- 成功响应示例：

```json
{ "code": 0, "msg": "获取商家列表成功", "data": { "total": 10, "page": 1, "size": 6, "list": [ { "id": 1, "name": "麦当劳（中关村店）", "image": "/images/shan_shop_1.jpg", "rating": "4.8", "monthly_sales": 3200, "delivery_time": 25, "delivery_fee": "3.00", "min_order": "20.00", "status": 1, "category_name": "快餐简餐" } ] } }
```

- 修改时间：2026-12-03 12:00

### GET /api/shops/:id

- 请求参数：路径 `id` 商家 ID
- 请求示例：`/api/shops/1`
- 成功响应示例：

```json
{ "code": 0, "msg": "获取商家详情成功", "data": { "id": 1, "name": "麦当劳（中关村店）", "notice": "麦辣鸡腿堡限时第二份半价，欢迎品尝。", "address": "北京市海淀区中关村大街1号", "category_name": "快餐简餐", "dishes": [ { "id": 1, "name": "巨无霸汉堡", "price": "24.00", "sales": 860 } ] } }
```

- 失败响应：HTTP 404，`{"code":404,"msg":"商家不存在","data":null}`
- 修改时间：2026-12-03 12:00

### GET /api/shops/:id/dishes

- 请求参数：路径 `id` 商家 ID
- 请求示例：`/api/shops/1/dishes`
- 成功响应示例：`{"code":0,"msg":"获取商家菜品成功","data":{"list":[{"id":1,"name":"巨无霸汉堡","price":"24.00","sales":860}],"hot":[{"id":1,"name":"巨无霸汉堡"}]}}`
- 修改时间：2026-12-03 12:00

### GET /api/dishes/:id

- 请求参数：路径 `id` 菜品 ID
- 请求示例：`/api/dishes/1`
- 成功响应示例：`{"code":0,"msg":"获取菜品详情成功","data":{"id":1,"shop_id":1,"name":"巨无霸汉堡","price":"24.00","shop_name":"麦当劳（中关村店）"}}`
- 修改时间：2026-12-03 12:00

### GET /api/search

- 请求参数：`kw` 关键词（必填）、`page`、`size`
- 请求示例：`/api/search?kw=汉堡&page=1&size=10`
- 成功响应示例：`{"code":0,"msg":"搜索成功","data":{"total":1,"page":1,"size":10,"list":[{"id":1,"name":"麦当劳（中关村店）"}],"dishes":[{"id":1,"name":"巨无霸汉堡","shop_id":1,"shop_name":"麦当劳（中关村店）"}]}}`
- 修改时间：2026-12-03 12:00

### GET /api/favorites

- 请求参数：无（需登录）
- 成功响应示例：`{"code":0,"msg":"获取收藏成功","data":[{"favorite_id":1,"id":2,"name":"蜜雪冰城（人大店）","rating":"4.7"}]}`
- 未登录响应：HTTP 401
- 修改时间：2026-12-03 12:00

### POST /api/favorites

- 请求参数（JSON）：`shopId` 商家 ID
- 请求示例：`{"shopId":2}`
- 成功响应示例：`{"code":0,"msg":"收藏成功","data":{"shopId":2}}`
- 修改时间：2026-12-03 12:00

### DELETE /api/favorites/:shopId

- 请求参数：路径 `shopId` 商家 ID
- 请求示例：`DELETE /api/favorites/2`
- 成功响应示例：`{"code":0,"msg":"已取消收藏","data":{"shopId":2}}`
- 修改时间：2026-12-03 12:00

### GET /api/orders

- 请求参数（query）：`status` 订单状态（可选，pending/preparing/delivering/completed/cancelled）、`page`、`size`；需登录
- 请求示例：`/api/orders?page=1&size=10&status=completed`
- 成功响应示例：`{"code":0,"msg":"获取订单成功","data":{"total":4,"page":1,"size":10,"list":[{"id":1,"order_no":"SHAN202611270001","shop_name":"麦当劳（中关村店）","total_amount":"52.00","status":"completed","items":[{"dish_name":"麦辣鸡腿堡","quantity":1}]}]}}`
- 修改时间：2026-12-03 12:00

### GET /api/orders/:id

- 请求参数：路径 `id` 订单 ID；需登录（仅本人或管理员）
- 请求示例：`/api/orders/1`
- 成功响应示例：`{"code":0,"msg":"获取订单详情成功","data":{"id":1,"order_no":"SHAN202611270001","address":"北京市海淀区中关村大街1号 3号楼 502","total_amount":"52.00","status":"completed","items":[{"dish_name":"麦辣鸡腿堡","price":"22.00","quantity":1}]}}`
- 修改时间：2026-12-03 12:00

### POST /api/orders

- 请求参数（JSON）：`shopId`、`address`（≥5 字）、`items` 数组（`dishId`、`quantity` 1-99）；需登录
- 请求示例：

```json
{ "shopId": 2, "address": "北京市海淀区中关村大街59号 品园5号楼 302", "items": [ { "dishId": 5, "quantity": 2 }, { "dishId": 6, "quantity": 1 } ] }
```

- 成功响应示例：`{"code":0,"msg":"下单成功","data":{"id":13,"order_no":"SHAN1796621569590907","total_amount":17,"status":"pending"}}`
- 失败响应：HTTP 400，菜品下架 / 未达起送价 / 购物车为空
- 修改时间：2026-12-03 12:00

### POST /api/ai/recommend

- 请求参数（JSON）：`preference` 口味偏好（必填）、`shopId` 商家 ID（可选，不传则全站推荐）、`budget` 预算（可选）
- 请求示例：`{"preference":"不吃辣，预算30元","shopId":3}`
- 成功响应示例（source=ai 表示大模型返回，local 表示降级）：

```json
{ "code": 0, "msg": "AI 推荐成功", "data": { "source": "ai", "reply": "30元内暂无菜品，推荐涮番茄锅的不辣菜品。", "dishes": [ { "id": 10, "name": "精品毛肚", "price": "32.00", "reason": "毛肚爽脆弹牙，涮番茄锅不辣也好吃。" } ] } }
```

- 修改时间：2026-12-03 12:00

### GET /api/admin/shops

- 请求参数：`page`、`size`、`kw`；需管理员 token
- 请求示例：`/api/admin/shops?page=1&size=10&kw=麦当劳`
- 成功响应示例：`{"code":0,"msg":"查询成功","data":{"total":10,"page":1,"size":10,"list":[{"id":1,"name":"麦当劳（中关村店）","category_name":"快餐简餐","status":1}]}}`
- 未登录 HTTP 401，非管理员 HTTP 403
- 修改时间：2026-12-03 12:00

### POST /api/admin/shops

- 请求参数：`categoryId`、`name`、`image`、`rating`、`monthlySales`、`deliveryTime`、`deliveryFee`、`minOrder`、`notice`、`address`、`status`
- 请求示例：`{"categoryId":1,"name":"新商家","image":"/images/shan_shop_1.jpg","rating":4.5,"monthlySales":0,"deliveryTime":30,"deliveryFee":3,"minOrder":20,"notice":"新店开业","address":"北京市海淀区","status":1}`
- 成功响应示例：`{"code":0,"msg":"新增商家成功","data":{"id":11}}`
- 修改时间：2026-12-03 12:00

### PUT /api/admin/shops/:id

- 请求参数：路径 `id` + 同新增字段
- 请求示例：`PUT /api/admin/shops/11`，body 同上
- 成功响应示例：`{"code":0,"msg":"修改商家成功","data":{"id":11}}`
- 修改时间：2026-12-03 12:00

### DELETE /api/admin/shops/:id

- 请求参数：路径 `id`
- 成功响应示例：`{"code":0,"msg":"删除商家成功","data":{"id":11}}`
- 失败响应：存在历史订单时 HTTP 400
- 修改时间：2026-12-03 12:00

### GET /api/admin/dishes

- 请求参数：`page`、`size`、`kw`、`shopId`
- 请求示例：`/api/admin/dishes?page=1&size=10&kw=汉堡&shopId=1`
- 成功响应示例：`{"code":0,"msg":"查询成功","data":{"total":40,"page":1,"size":10,"list":[{"id":1,"name":"巨无霸汉堡","shop_name":"麦当劳（中关村店）","price":"24.00","status":1}]}}`
- 修改时间：2026-12-03 12:00

### POST /api/admin/dishes

- 请求参数：`shopId`、`name`、`image`、`price`、`description`、`sales`、`status`
- 请求示例：`{"shopId":1,"name":"新品汉堡","image":"/images/shan_dish_burger.jpg","price":26,"description":"限时新品","sales":0,"status":1}`
- 成功响应示例：`{"code":0,"msg":"新增菜品成功","data":{"id":41}}`
- 修改时间：2026-12-03 12:00

### PUT /api/admin/dishes/:id

- 请求参数：路径 `id` + 同新增字段
- 成功响应示例：`{"code":0,"msg":"修改菜品成功","data":{"id":41}}`
- 修改时间：2026-12-03 12:00

### DELETE /api/admin/dishes/:id

- 请求参数：路径 `id`
- 成功响应示例：`{"code":0,"msg":"删除菜品成功","data":{"id":41}}`
- 修改时间：2026-12-03 12:00

### GET /api/admin/users

- 请求参数：`page`、`size`、`kw`（用户名/手机号）
- 请求示例：`/api/admin/users?page=1&size=10&kw=shan`
- 成功响应示例：`{"code":0,"msg":"查询成功","data":{"total":9,"page":1,"size":10,"list":[{"id":2,"username":"shanhs","phone":"13800000001","role":"user","created_at":"2026-12-03T02:00:00.000Z"}]}}`
- 修改时间：2026-12-03 12:00

### POST /api/admin/users

- 请求参数：`username`、`phone`、`role`（user/admin）、`password`
- 请求示例：`{"username":"newuser","phone":"13800001234","role":"user","password":"123456"}`
- 成功响应示例：`{"code":0,"msg":"新增用户成功","data":{"id":10}}`
- 修改时间：2026-12-03 12:00

### PUT /api/admin/users/:id

- 请求参数：路径 `id` + `username`、`phone`、`role`、`password`（留空不修改密码）
- 成功响应示例：`{"code":0,"msg":"修改用户成功","data":{"id":10}}`
- 修改时间：2026-12-03 12:00

### DELETE /api/admin/users/:id

- 请求参数：路径 `id`
- 成功响应示例：`{"code":0,"msg":"删除用户成功","data":{"id":10}}`
- 失败响应：删除当前登录管理员或存在历史订单时 HTTP 400
- 修改时间：2026-12-03 12:00

### GET /api/admin/stat/overview

- 请求参数：无（需管理员）
- 请求示例：`/api/admin/stat/overview`
- 成功响应示例：

```json
{ "code": 0, "msg": "获取统计数据成功", "data": { "counts": { "users": 9, "shops": 10, "dishes": 40, "orders": 12, "amount": 666 }, "categoryStats": [ { "name": "汉堡炸鸡", "total": 1 } ], "orderStatus": [ { "status": "completed", "total": 8 } ], "recentOrders": [ { "day": "2026-12-01", "total": 2 } ] } }
```

- 修改时间：2026-12-03 12:00

### POST /api/auth/admin-register

- 请求参数：`username`、`password`、`phone`、`adminCode`（管理员邀请码）
- 请求示例：`{"username":"shanadmin","password":"123456","phone":"13800001234","adminCode":"shan-admin-2026"}`
- 成功响应示例：`{"code":0,"msg":"管理员注册成功","data":{"token":"JWT","user":{"id":10,"username":"shanadmin","phone":"13800001234","role":"admin"}}}`
- 失败响应：邀请码错误返回 403；用户名重复或参数不合法返回 400
- 修改时间：2026-12-10 16:20
