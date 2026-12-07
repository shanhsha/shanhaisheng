# 美团模仿与制作 项目规划 Spec

## Why

《高级网页设计 I》三级项目要求独立完成一个完整网站，并按 20 项评分标准（100 分）验收。现选定「美团」为模仿对象，需要把已有的前后端骨架规划为可交付的完整项目：不少于 8 个前台页面、真实数据库与接口、登录鉴权、3 个实体的后台管理、真实数据驱动的图表、LLM 调用、过程文档、Git 发布与报告/视频素材。

本次仅输出规划文档，不编写业务代码。

## 项目定位

| 项目项     | 规划结论                                                 |
| ------- | ---------------------------------------------------- |
| 项目名称    | 单海晟的美团模仿与制作                                          |
| 选题来源    | 给定题目（美团），模仿类                                         |
| 学员信息    | 姓名：单海晟　学号：24001010307                                |
| 所选端     | 移动端 H5（设计宽度 375–430，页面居中，最大宽度 480；不做全站响应式）           |
| 后端路径    | 路径 A：Node.js + Express + MySQL（端口固定 9307）            |
| 前端技术    | 原生 HTML5 + CSS3 + 原生 JavaScript（ES6+），禁止第三方库、框架与 CDN |
| 页面相似度路径 | 还原路径：以美团外卖 H5 首页/商家页为参考，至少首页高精度还原，保留原图截图             |
| AI 编程工具 | Trae，模型 DeepSeek-V4.1-Flash（SiliconFlow 接口）          |
| 发布方式    | GitHub 公开仓库（shanhsha/shanhaisheng），提交记录 ≥3 条且粒度对应功能  |

## What Changes

* 重写 `frontend/index.html` 为美团首页，新增 8 个前台页面，形成 9 页前台体系。
* 重写 `frontend/css/shan_style.css` 为美团视觉规范（美团黄 `#FFD100`、深灰 `#1F1F1F`、白卡片、圆角、统一间距），新增后台样式与页面级样式。
* 后端在现有 Express 骨架上扩展认证、分类、商家、菜品、搜索、订单、收藏、后台 CRUD、统计、AI 推荐接口；保持 `/api` 前缀、9307 端口与统一响应格式。
* 数据库由空库扩展为 7 张表（`shan_` 前缀），每表插入 ≥8 条真实业务测试数据。
* 引入 JWT + bcryptjs 实现登录态与鉴权拦截；后台页面与后台接口双重保护。
* 仪表盘使用原生 Canvas 绘制图表，数据来自统计接口，不使用 ECharts（遵守 AGENTS.md 禁止第三方库规则）。
* 接入 1 项 LLM 能力：AI 点餐助手，由后端代理调用，密钥只存 `backend/.env`。
* 保留 `database.html` 作为后台开发调试工具，不纳入前台 8 页统计，控制台入口放在后台，发布前可按需移除。
* 持续维护 `shanhaisheng_prompt.md`（≥10 条）、`backend/shan_interface.md`、`backend/shan_database.md`、README 与 AGENTS.md。
* **BREAKING**：现有魔法主题首页与导航将被美团首页替换；原 `index.html` 上的项目信息与页面导航不再保留在原页面结构中，改由首页底部/个人中心承载。

## Impact

* 受影响能力：前台页面体系、数据模型、接口、认证鉴权、后台管理、图表、LLM、文档与发布。
* 受影响代码：
  * `frontend/index.html`、`frontend/database.html`、`frontend/css/shan_style.css`、`frontend/js/*`
  * 新增 `frontend/list.html`、`detail.html`、`search.html`、`cart.html`、`orders.html`、`login.html`、`register.html`、`profile.html`
  * 新增 `frontend/admin/*.html`、`frontend/css/shan_admin.css`、`frontend/js/shan_admin*.js`
  * `backend/app.js`、`backend/routes/*`、`backend/controllers/*`、`backend/config/shan_db.js`、`backend/.env`
  * `backend/shan_interface.md`、`backend/shan_database.md`、`shanhaisheng_prompt.md`、`readme.md`、`AGENTS.md`

## ADDED Requirements

### Requirement: 前台页面体系

系统 SHALL 提供 9 个前台页面，每页包含页头、主体、页脚（或底部 tabbar），`viewport` 设置正确，统一引用同一份外部 CSS，页面结构与跳转关系完整。

| 序号 | 页面文件            | 页面名称     | 层级 | 主要功能                                  |
| -- | --------------- | -------- | -- | ------------------------------------- |
| 1  | `index.html`    | 首页       | 一级 | 定位、搜索入口、分类金刚区、轮播、限时优惠、推荐商家列表、tabbar   |
| 2  | `list.html`     | 商家列表     | 二级 | 分类筛选、排序、分页/加载更多、商家卡片                  |
| 3  | `detail.html`   | 商家详情     | 三级 | `?id=` 传参、店铺信息、公告、菜品 tab、菜品列表、加购、评价摘要 |
| 4  | `search.html`   | 搜索结果     | 自选 | 关键词搜索、历史搜索（localStorage）、热词、结果列表      |
| 5  | `cart.html`     | 购物车/确认订单 | 自选 | 已选菜品、数量增减、总价、地址、提交订单                  |
| 6  | `orders.html`   | 我的订单     | 自选 | 订单列表、状态筛选、订单详情弹层                      |
| 7  | `login.html`    | 登录       | 必选 | 表单校验、登录、token 保存                      |
| 8  | `register.html` | 注册       | 必选 | 表单校验、注册接口、用户名唯一性                      |
| 9  | `profile.html`  | 个人中心（我的） | 必选 | 用户信息、订单入口、收藏、退出登录                     |

#### Scenario: 首页浏览

* **WHEN** 用户打开首页
* **THEN** 页面展示定位、搜索框、分类入口、轮播与商家推荐列表，数据来自分类与商家列表接口

#### Scenario: 列表进入详情

* **WHEN** 用户在列表页点击某商家
* **THEN** 跳转 `detail.html?id=<商家ID>`，详情页用 `URLSearchParams` 读取 id 并调用详情接口渲染，详情内容多于列表项

#### Scenario: 搜索

* **WHEN** 用户在搜索页输入关键词并提交
* **THEN** 调用搜索接口返回匹配商家，关键词写入本地搜索历史

### Requirement: 数据模型与测试数据

系统 SHALL 使用 MySQL 建立 7 张业务表，表名与字段命名以 `shan_` 开头，具备主外键关联；每张表建立后插入不少于 8 条有业务意义的测试数据。

| 表名                 | 说明   | 关键字段                                                                                                           |
| ------------------ | ---- | -------------------------------------------------------------------------------------------------------------- |
| `shan_users`       | 用户   | id、username、password（bcrypt）、phone、role、avatar、created\_at                                                     |
| `shan_categories`  | 美食分类 | id、name、icon、sort                                                                                              |
| `shan_shops`       | 商家   | id、category\_id、name、image、rating、monthly\_sales、delivery\_time、delivery\_fee、min\_order、notice、address、status |
| `shan_dishes`      | 菜品   | id、shop\_id、name、image、price、description、sales、status                                                          |
| `shan_orders`      | 订单   | id、order\_no、user\_id、shop\_id、total\_amount、address、status、created\_at                                        |
| `shan_order_items` | 订单明细 | id、order\_id、dish\_id、dish\_name、price、quantity                                                                |
| `shan_favorites`   | 收藏   | id、user\_id、shop\_id、created\_at                                                                               |

#### Scenario: 重建数据库

* **WHEN** 在新机器上仅使用 `backend/shan_database.md`
* **THEN** 按顺序执行 SQL 可重建全部表、关联关系与测试数据，不依赖其他文件

### Requirement: 接口与统一响应

系统 SHALL 提供不少于 15 个接口，采用接近 RESTful 的风格，统一返回 `{ "code": 0, "msg": "提示信息", "data": {...} }`，列表接口返回 `{ total, page, size, list }`。

| 分组 | 方法与路径                                         | 说明                 |
| -- | --------------------------------------------- | ------------------ |
| 认证 | `POST /api/auth/register`                     | 注册，用户名唯一           |
| 认证 | `POST /api/auth/login`                        | 登录，返回 token 与用户信息  |
| 认证 | `GET /api/auth/me`                            | 获取当前登录用户           |
| 公共 | `GET /api/categories`                         | 分类列表               |
| 公共 | `GET /api/shops?page&size&categoryId&sort&kw` | 商家分页列表与筛选          |
| 公共 | `GET /api/shops/:id`                          | 商家详情               |
| 公共 | `GET /api/shops/:id/dishes`                   | 商家菜品（按分类分组）        |
| 公共 | `GET /api/dishes/:id`                         | 菜品详情               |
| 公共 | `GET /api/search?kw&page&size`                | 关键词搜索              |
| 收藏 | `GET /api/favorites`                          | 当前用户收藏列表（需登录）      |
| 收藏 | `POST /api/favorites`                         | 新增收藏（需登录）          |
| 收藏 | `DELETE /api/favorites/:shopId`               | 取消收藏（需登录）          |
| 订单 | `GET /api/orders`                             | 我的订单（需登录）          |
| 订单 | `GET /api/orders/:id`                         | 订单详情（需登录）          |
| 订单 | `POST /api/orders`                            | 提交订单（需登录）          |
| AI | `POST /api/ai/recommend`                      | AI 点餐推荐            |
| 后台 | `GET /api/admin/shops`                        | 商家管理列表（搜索+分页，需管理员） |
| 后台 | `POST /api/admin/shops`                       | 新增商家（需管理员）         |
| 后台 | `PUT /api/admin/shops/:id`                    | 修改商家（需管理员）         |
| 后台 | `DELETE /api/admin/shops/:id`                 | 删除商家（需管理员）         |
| 后台 | `GET /api/admin/dishes`                       | 菜品管理列表（搜索+分页，需管理员） |
| 后台 | `POST /api/admin/dishes`                      | 新增菜品（需管理员）         |
| 后台 | `PUT /api/admin/dishes/:id`                   | 修改菜品（需管理员）         |
| 后台 | `DELETE /api/admin/dishes/:id`                | 删除菜品（需管理员）         |
| 后台 | `GET /api/admin/users`                        | 用户管理列表（搜索+分页，需管理员） |
| 后台 | `POST /api/admin/users`                       | 新增用户（需管理员）         |
| 后台 | `PUT /api/admin/users/:id`                    | 修改用户（需管理员）         |
| 后台 | `DELETE /api/admin/users/:id`                 | 删除用户（需管理员）         |
| 统计 | `GET /api/admin/stat/overview`                | 仪表盘统计数据（需管理员）      |

#### Scenario: 分页与搜索

* **WHEN** 前端请求商家列表并传入 `page`、`size`、`kw`
* **THEN** 接口返回 `total`、`page`、`size`、`list`，前端渲染分页控件与卡片列表

#### Scenario: 未授权访问

* **WHEN** 未携带 token 或 token 失效时请求后台接口
* **THEN** 返回 HTTP 401 与 `{ code: 401, msg: "未登录或登录已失效", data: null }`，前端清除 token 并跳转登录页

### Requirement: 登录注册与鉴权

系统 SHALL 实现登录、注册页面与接口，密码使用 bcryptjs 加密存储，登录成功返回 JWT 并存入 `localStorage`，刷新后通过 `/api/auth/me` 恢复登录态；管理接口统一校验 token 与 `role=admin`。

#### Scenario: 登录态保持

* **WHEN** 用户登录后刷新页面
* **THEN** 页面仍显示已登录状态与用户信息

#### Scenario: 后台拦截

* **WHEN** 未登录用户直接访问后台页面
* **THEN** 前端守卫跳转后台登录页，接口同时返回 401

### Requirement: 后台管理与仪表盘

系统 SHALL 提供独立后台，包含后台登录、仪表盘、商家管理、菜品管理、用户管理 5 个页面；3 个实体均支持列表、搜索、分页、新增、编辑、删除，字段覆盖前台列表与详情主要内容；仪表盘图表由 `/api/admin/stat/overview` 真实数据驱动。

| 后台页面                   | 功能                    |
| ---------------------- | --------------------- |
| `admin/login.html`     | 管理员登录（校验角色）           |
| `admin/dashboard.html` | 数据总览 + Canvas 柱状图/环形图 |
| `admin/shops.html`     | 商家 CRUD、关键词搜索、分页      |
| `admin/dishes.html`    | 菜品 CRUD、按商家/名称搜索、分页   |
| `admin/users.html`     | 用户 CRUD、搜索、分页、角色控制    |

#### Scenario: 图表真实数据

* **WHEN** 打开仪表盘
* **THEN** 图表数据来自统计接口（各分类商家数、菜品数、用户数、近 7 天订单数），刷新后随数据库变化

#### Scenario: 实体删除二次确认

* **WHEN** 管理员点击删除
* **THEN** 弹出确认提示，确认后调用 DELETE 接口并刷新列表

### Requirement: JavaScript 交互与动画

系统 SHALL 实现不少于 8 个 JavaScript 效果，并实现不少于 3 处动画，至少覆盖 transition、animation、canvas 三种类型中的两种。

| 编号 | 类型 | 效果                  | 触发方式                         |
| -- | -- | ------------------- | ---------------------------- |
| 1  | JS | 首页轮播图               | 自动播放 + 指示点/滑动切换              |
| 2  | JS | 菜品分类 tab            | 点击分类标签切换菜品                   |
| 3  | JS | 搜索过滤                | 输入框 input + 回车               |
| 4  | JS | 滚动监听                | 商家详情页吸顶、返回顶部                 |
| 5  | JS | 本地存储                | 搜索历史、收藏、购物车                  |
| 6  | JS | 表单校验                | 登录/注册/后台表单 submit            |
| 7  | JS | 购物车增减               | 加减按钮 + 总价联动                  |
| 8  | JS | 分页/加载更多             | 列表页滚动或点击                     |
| 9  | 动画 | transition 悬停/按压反馈  | hover / active，0.2s ease     |
| 10 | 动画 | animation 骨架屏/指示点呼吸 | 加载时/自动，无限循环                  |
| 11 | 动画 | canvas 仪表盘图表        | 页面加载 + requestAnimationFrame |

#### Scenario: 效果记录

* **WHEN** 项目验收
* **THEN** 报告中逐项列明每个效果的用途、触发方式与关键代码位置，并附运行截图

### Requirement: AI 点餐助手

系统 SHALL 接入至少 1 项 LLM 能力：首页与商家详情页提供「AI 点餐助手」，用户输入口味/预算后由后端代理调用 SiliconFlow 的 DeepSeek-V4.1-Flash，返回推荐菜品与理由。

* API Key 仅存放在 `backend/.env` 的 `AI_API_KEY`，不得出现在前端、Git 与文档中。
* 后端接口 `POST /api/ai/recommend` 负责组装提示词、调用与降级。
* 调用超时或额度不足时返回本地规则推荐，并提示「AI 服务暂不可用，已为你推荐热门菜品」。
* 提示词记录中记录调用目的、实现方式与效果截图位置。

#### Scenario: AI 推荐成功

* **WHEN** 用户在详情页输入「不吃辣，预算 30 元」
* **THEN** 页面展示 2–3 个推荐菜品与推荐理由

#### Scenario: AI 降级

* **WHEN** 上游接口超时或返回错误
* **THEN** 页面展示热门菜品并给出降级提示，不出现白屏

### Requirement: 静态资源与项目规范

系统 SHALL 遵守以下规范：

* 图片、图标、字体全部存放本地；不得出现任何 CDN 链接；不得使用带文字的截图充当页面图片。
* 自定义图标不少于 3 处，统一使用本地 SVG symbol 雪碧图（或本地 iconfont），后台与前台复用。
* CSS 类名、JS 变量名、JS 函数名、数据库表名以 `shan_` 开头。
* 每个文件头部注释包含姓名、学号、时间、大模型；文件名与目录名全部使用英文。
* 前端接口请求成功与错误均输出到浏览器控制台（`console.log` / `console.error`）。

#### Scenario: 资源自查

* **WHEN** 在项目中全局搜索 `http://`、`https://`、`cdn`
* **THEN** 仅允许出现在文档链接与本地说明中，页面引用与脚本引用中不得出现

### Requirement: 过程记录、Git 与交付物

系统 SHALL 产出并持续维护以下记录：

* `shanhaisheng_prompt.md`：不少于 10 条，含时间、提示词全文、模型名称、产出说明，只追加不覆盖。
* `backend/shan_interface.md`：每个接口含路径、方法、请求参数示例、响应示例、修改时间。
* `backend/shan_database.md`：按执行顺序记录建表、测试数据 SQL，可完整重建数据库。
* `readme.md`：项目概况、技术架构、目录结构、本地运行步骤、发布链接。
* Git：提交不少于 3 次，使用 `feat:` / `fix:` / `docs:` 前缀，粒度对应功能，推送至公开仓库。
* 报告与视频：按《三级项目报告》模板整理页面截图（含美团原图）、记录截图、接口测试截图、Git 截图；演示视频 MP4 1–3 分钟由本人录制。

#### Scenario: 发布检查

* **WHEN** 项目发布前
* **THEN** 仓库不含 `node_modules` 与 `.env`，README 可指引他人本地启动，GitHub 地址可访问

## MODIFIED Requirements

无（现有健康检查与数据库测试接口保留，作为开发调试能力）。

## REMOVED Requirements

无。

## 非目标（本期不做）

* 不实现真实支付、地图定位、短信验证码、骑手调度；下单流程以模拟状态流转实现。
* 不引入 Vue / React / jQuery / Bootstrap / ECharts / Swiper 等第三方库或 CDN。
* 不实现多端响应式，仅保证移动端 375–430 宽度显示良好。
* 本次不编写业务代码，仅产出 spec / tasks / checklist。
* 演示视频录制、项目答辩与报告最终排版由本人完成，规划中只列出素材与检查项。

## 风险与对策

| 风险               | 对策                                                         |
| ---------------- | ---------------------------------------------------------- |
| 商家/菜品图片缺失或版权问题   | 使用本地免费素材或自制 SVG 插画，统一存放 `frontend/images/`                 |
| LLM 免费额度不足       | 后端缓存结果 + 规则降级，报告中说明调用方式与效果                                 |
| MySQL 服务未启动导致连不上 | README 写明 `Start-Service MySQL84` 与 `start_backend.bat` 用法 |
| 评分项「无关文件」扣分      | 发布前清理 `database.html` 之外的无用文件，保留的调试页不入前台导航                 |
| 开发周期紧、功能堆叠       | 按 tasks.md 顺序推进，先保证 8 页 + 5 接口 + 3 实体后台达标，再做 AI 与扩展        |
