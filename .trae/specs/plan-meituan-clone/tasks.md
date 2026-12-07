# Tasks

> 项目：单海晟的美团模仿与制作　|　学号：24001010307
> 本清单为实施阶段的任务拆解，本次仅规划，不执行。

- [x] Task 1: 项目基线与设计资产（对应评分项 1/2/3/4）
  - [x] SubTask 1.1: 保存美团外卖参考截图（首页、列表、商家详情）到 `docs/reference/`，仅用于报告与原图对照
  - [x] SubTask 1.2: 更新 `AGENTS.md` 与 `readme.md`：项目名称、端、后端路径、目录结构、运行步骤、发布地址
  - [x] SubTask 1.3: 输出页面跳转关系图（首页 → 列表 → 详情 → 购物车 → 订单；登录/注册/个人中心互通）
  - [x] SubTask 1.4: 确定美团视觉规范：主色 `#FFD100`、深灰 `#1F1F1F`、白卡片、圆角 12px、间距 8/12/16、移动端 480 容器
  - [x] SubTask 1.5: 规划本地素材目录：`frontend/images/`（商家/菜品图）、`frontend/images/shan_icons.svg`（SVG 图标雪碧图）、`frontend/fonts/`（如需 iconfont）
  - [x] 验证：README 可按文档启动现有项目；参考截图与视觉规范落盘

- [x] Task 2: 数据库设计与种子数据（对应评分项 10/15）
  - [x] SubTask 2.1: 在 `backend/shan_database.md` 追加建库与 7 张表 SQL（`shan_users`、`shan_categories`、`shan_shops`、`shan_dishes`、`shan_orders`、`shan_order_items`、`shan_favorites`）
  - [x] SubTask 2.2: 每表插入 ≥8 条测试数据（真实商家名、菜品名、价格、分类、订单、用户；管理员账号 role=admin）
  - [x] SubTask 2.3: 执行 SQL 建表，使用 `backend/.env` 凭据验证连接与表结构
  - [x] SubTask 2.4: 导出可重建验证：仅按文档顺序执行 SQL 后数据量与关联正确
  - [x] 验证：`GET /api/health` 返回 `database: connected`；每表 `COUNT(*) >= 8`

- [x] Task 3: 后端基础设施与鉴权（对应评分项 11/12）
  - [x] SubTask 3.1: 新增依赖 `jsonwebtoken`、`bcryptjs`（npm 安装），扩展 `backend/.env`：`JWT_SECRET`、`AI_API_KEY`（不提交）
  - [x] SubTask 3.2: 统一响应与错误处理：`{ code, msg, data }`，401/400/500 分支；列表统一 `{ total, page, size, list }`
  - [x] SubTask 3.3: 实现 `POST /api/auth/register`、`POST /api/auth/login`、`GET /api/auth/me`；bcrypt 加密，JWT 有效期 7 天
  - [x] SubTask 3.4: 实现鉴权中间件（解析 `Authorization: Bearer`）与管理端中间件（校验 `role=admin`），未登录/无权限返回 401/403
  - [x] SubTask 3.5: 在 `backend/shan_interface.md` 追加认证接口文档与请求/响应示例
  - [x] 验证：Postman/curl 完成注册、登录、带 token 获取 me、无 token 请求后台接口返回 401

- [x] Task 4: 公共数据接口（对应评分项 7/10）
  - [x] SubTask 4.1: `GET /api/categories` 分类列表
  - [x] SubTask 4.2: `GET /api/shops` 分页 + `categoryId` + `sort`（评分/销量/配送）+ `kw` 搜索
  - [x] SubTask 4.3: `GET /api/shops/:id` 商家详情、`GET /api/shops/:id/dishes` 按菜品分类分组
  - [x] SubTask 4.4: `GET /api/dishes/:id` 菜品详情、`GET /api/search` 关键词搜索分页
  - [x] SubTask 4.5: 全部接口追加到 `shan_interface.md`，含参数表与 JSON 示例
  - [x] 验证：5 个以上公共接口返回统一格式；分页 total 与 list 正确；搜索命中/空结果均正常

- [x] Task 5: 用户业务接口（对应评分项 7/11/12）
  - [x] SubTask 5.1: 收藏接口 `GET/POST /api/favorites`、`DELETE /api/favorites/:shopId`
  - [x] SubTask 5.2: 订单接口 `GET /api/orders`、`GET /api/orders/:id`、`POST /api/orders`（事务写入订单与明细）
  - [x] SubTask 5.3: 参数校验与错误提示（菜品不存在、库存/状态异常、未登录）
  - [x] SubTask 5.4: 追加接口文档
  - [x] 验证：登录用户可收藏/取消收藏、下单后订单列表可见，未登录返回 401

- [x] Task 6: 前台设计系统与公共组件（对应评分项 5/6）
  - [x] SubTask 6.1: 重写 `frontend/css/shan_style.css`：变量、重置、移动端容器、头部、tabbar、卡片、按钮、表单、Toast、骨架屏
  - [x] SubTask 6.2: 生成 `shan_icons.svg` 雪碧图（首页/订单/我的/搜索/定位/加购/收藏/返回等 ≥8 个），用 `<use>` 引用
  - [x] SubTask 6.3: `frontend/js/shan_common.js`：登录态读取、请求封装（统一 401 拦截）、Toast、tabbar 高亮、返回顶部
  - [x] SubTask 6.4: 各页面统一文件头注释（姓名/学号/时间/大模型）与 viewport
  - [x] 验证：任取 2 个页面，头部/tabbar/按钮/图标风格一致，控制台无 404

- [x] Task 7: 首页与搜索页（对应评分项 1/5/8/9）
  - [x] SubTask 7.1: `index.html`：定位、搜索入口、8 个分类金刚区、轮播、限时优惠、推荐商家列表
  - [x] SubTask 7.2: 首页脚本：轮播自动播放/指示点、分类跳转、商家列表渲染、骨架屏
  - [x] SubTask 7.3: `search.html`：热词、本地搜索历史（localStorage）、搜索结果渲染与空状态
  - [x] SubTask 7.4: 首页/搜索页接口对接与 console 输出
  - [x] 验证：首页数据来自接口；轮播可切换；搜索历史刷新后仍存在；关键词结果正确

- [x] Task 8: 列表与详情页（对应评分项 7/8/9/10）
  - [x] SubTask 8.1: `list.html`：分类/排序筛选、商家卡片、分页或加载更多
  - [x] SubTask 8.2: `detail.html`：`URLSearchParams` 获取 id、店铺信息、公告、菜品分类 tab、菜品列表、评价摘要
  - [x] SubTask 8.3: 详情页吸顶导航、返回顶部、收藏按钮、加购入口
  - [x] SubTask 8.4: 列表 → 详情跳转与返回态保持（分类/页码）
  - [x] 验证：`detail.html?id=1` 与 `?id=2` 内容不同；详情信息量多于列表；tab 切换正确

- [x] Task 9: 购物车、订单、登录注册与个人中心（对应评分项 1/8/11）
  - [x] SubTask 9.1: `cart.html`：购物车本地存储、数量增减、总价联动、地址填写、提交订单
  - [x] SubTask 9.2: `orders.html`：订单列表、状态筛选、订单详情弹层
  - [x] SubTask 9.3: `login.html` / `register.html`：正则校验（用户名、密码、手机号）、错误提示、登录成功写 token 并跳转
  - [x] SubTask 9.4: `profile.html`：用户信息、订单入口、收藏列表、退出登录
  - [x] SubTask 9.5: 未登录访问订单/个人中心自动跳转登录，登录后回跳原页面
  - [x] 验证：注册新用户 → 登录 → 加购 → 下单 → 订单列表可见 → 刷新后仍登录

- [x] Task 10: 后台管理（对应评分项 12/13/17）
  - [x] SubTask 10.1: `admin/login.html` 管理员登录并校验 role，非管理员拒绝
  - [x] SubTask 10.2: `admin/dashboard.html`：统计卡片 + Canvas 柱状图（分类商家数）与环形图（订单状态），数据来自 `/api/admin/stat/overview`
  - [x] SubTask 10.3: `admin/shops.html`：列表/搜索/分页/新增/编辑/删除（弹窗表单 + 二次确认）
  - [x] SubTask 10.4: `admin/dishes.html`：同上，支持按商家与名称搜索、价格校验
  - [x] SubTask 10.5: `admin/users.html`：同上，密码新增/重置使用 bcrypt，禁止删除当前登录管理员
  - [x] SubTask 10.6: 后台页面守卫：无 token 或非 admin 跳转登录；接口 401 统一拦截
  - [x] 验证：3 个实体 CRUD 全通；清空 token 后无法进入后台；图表随数据变化（Network 可见统计接口）

- [x] Task 11: AI 点餐助手（对应评分项 14）
  - [x] SubTask 11.1: 后端 `POST /api/ai/recommend`：组装菜品上下文与用户偏好，调用 SiliconFlow `deepseek-ai/DeepSeek-V4.1-Flash`
  - [x] SubTask 11.2: 密钥读取 `process.env.AI_API_KEY`，超时 15s，失败降级为热门菜品规则推荐
  - [x] SubTask 11.3: 首页/详情页 AI 助手入口与结果卡片（推荐菜 + 理由 + 加载/失败态）
  - [x] SubTask 11.4: 报告中记录调用目的、实现方式、效果截图；提示词记录补充相关条目
  - [x] 验证：真实偏好输入可返回推荐；断网/错误 key 时展示降级提示不白屏；前端源码不含 key

- [x] Task 12: 联调、测试、文档与发布（对应评分项 15/16/17/18/19）
  - [x] SubTask 12.1: 全链路自测：8 个前台页面 + 后台 5 页 + 全部接口；Chrome/Edge 不同宽度检查
  - [x] SubTask 12.2: 补充 `shan_interface.md`、`shan_database.md`、`shanhaisheng_prompt.md`（≥10 条）与 README 发布链接
  - [x] SubTask 12.3: 资源自查：全局搜索 CDN/第三方库；确认本地图标 ≥3 处、无文字截图、无 node_modules/.env 入库
  - [x] SubTask 12.4: Git 分功能提交（≥3 次，`feat/fix/docs` 前缀）并推送 GitHub 公开仓库
  - [x] SubTask 12.5: 整理报告素材（原图/实现图、接口测试、数据库、Git、AI 截图）与 1–3 分钟演示视频脚本
  - [x] 验证：`checklist.md` 全部勾选；GitHub 可 clone；README 按步骤可启动

# Task Dependencies

- Task 2 依赖 Task 1（视觉与结构确定后再定表结构字段）
- Task 3 依赖 Task 2（用户表与角色）
- Task 4、Task 5 依赖 Task 3（统一响应与鉴权中间件）
- Task 6 依赖 Task 1（设计规范与素材）
- Task 7、Task 8 依赖 Task 4、Task 6
- Task 9 依赖 Task 5、Task 6
- Task 10 依赖 Task 4、Task 5（后台接口与鉴权）
- Task 11 依赖 Task 3（后端代理与配置）
- Task 12 依赖 Task 1–11 全部完成

# 可并行项

- Task 2 与 Task 6 可在 Task 1 完成后并行
- Task 7 与 Task 8 可并行（均基于公共接口与设计系统）
- Task 10 与 Task 11 可并行（互不依赖）
