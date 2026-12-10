# 单海晟的美团模仿与制作

- 姓名：单海晟
- 学号：24001010307
- 项目名称：单海晟的美团模仿与制作
- 项目类别：模仿类（美团外卖 H5）
- 技术栈：原生 HTML5 / CSS3 / JavaScript（ES6+）+ Node.js / Express + MySQL
- 发布仓库：https://github.com/shanhsha/shanhaisheng.git
- 本地访问：http://localhost:9307/intro.html（导览页）/ index.html（前台首页）

## 项目简介

本项目以美团外卖 H5 为参考对象，完成一个移动端（设计宽度 375–430）外卖点餐网站：首页、商家列表、商家详情、搜索、购物车、订单、登录、注册、个人中心共 9 个前台页面，以及登录、管理员注册、数据仪表盘、商家管理、菜品管理、用户管理共 6 个后台页面。前端全部使用原生技术实现，不引入任何第三方库、框架或 CDN；后端提供 32 个 RESTful 风格接口，数据来自 MySQL；并接入大模型实现「AI 点餐助手」。

## 技术架构

| 层次 | 技术选型 | 说明 |
| --- | --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript | 移动端全屏自适应，统一设计变量与组件 |
| 图标 | 本地 SVG 雪碧图 | `frontend/images/shan_icons.svg`，`<use>` 引用 |
| 后端 | Node.js + Express | RESTful + MVC，端口 9307，`/api` 前缀 |
| 鉴权 | JWT + bcryptjs | token 有效期 7 天，管理员接口双重校验 |
| 数据库 | MySQL 8.4 | 7 张 `shan_` 前缀业务表，含外键与测试数据 |
| 图表 | 原生 Canvas | 柱状图、环形图、折线图，无 ECharts |
| AI | SiliconFlow DeepSeek-V4.1-Flash | 后端代理调用，密钥仅存 `backend/.env`，失败自动降级 |

## 目录结构

```
.
├── AGENTS.md                    # 项目开发规则
├── readme.md                    # 项目说明
├── start_project.bat            # Windows 一键启动项目（推荐，调用 ps1）
├── start_project.ps1            # 一键启动逻辑（检查环境、启动服务、打开首页）
├── start_backend.bat            # Windows 仅启动后端
├── render.yaml                  # Render 在线部署蓝图
├── shanhaisheng_prompt.md       # AI 开发指令记录（追加写入）
├── frontend/                    # 前端（由 express.static 托管）
│   ├── index.html               # 首页
│   ├── list.html                # 商家列表
│   ├── detail.html              # 商家详情
│   ├── search.html              # 搜索
│   ├── cart.html                # 购物车 / 确认订单
│   ├── orders.html              # 我的订单
│   ├── login.html               # 登录
│   ├── register.html            # 注册
│   ├── profile.html             # 个人中心
│   ├── database.html            # 数据库连接测试（后台调试工具）
│   ├── intro.html               # 项目导览页（介绍与入口）
│   ├── admin/                   # 后台页面
│   │   ├── login.html
│   │   ├── register.html
│   │   ├── dashboard.html
│   │   ├── shops.html
│   │   ├── dishes.html
│   │   └── users.html
│   ├── css/shanhaisheng.css     # 前台设计系统（姓名全拼命名）
│   ├── css/shanhaisheng_admin.css # 后台设计系统
│   ├── js/                      # 公共脚本与页面脚本
│   ├── images/                  # 本地图片与 SVG 图标
│   └── fonts/                   # 本地字体（预留）
├── docs/                        # 交付文档与素材
│   ├── screenshots/             # 项目运行截图
│   ├── reference/               # 美团参考截图
│   ├── test_record.md           # 接口与兼容性测试记录
│   └── shan_database_export.sql # 数据库导出文件（mysqldump）
└── backend/                     # 后端
    ├── server.js                # 服务入口，端口 9307
    ├── app.js                   # Express 装配与路由挂载
    ├── config/shan_db.js        # MySQL 连接池
    ├── controllers/             # 控制器
    ├── middlewares/shan_auth.js # JWT 鉴权中间件
    ├── routes/                  # 路由
    ├── utils/shan_response.js   # 统一响应工具
    ├── scripts/shan_init_db.js  # 按文档一键重建数据库
    ├── .env                     # 数据库与 AI 密钥（已 gitignore）
    ├── shan_interface.md        # 接口记录（追加写入）
    └── shan_database.md         # 数据库记录（追加写入）
```

## 本地运行

### 前置配置：backend/.env

参考 `backend/.env.example`，在 `backend/.env` 中填写数据库与密钥（该文件已被 `.gitignore` 忽略）：

```
DB_USER=root
DB_PASSWORD=你的密码
DB_HOST=localhost
DB_NAME=shan_portfolio
JWT_SECRET=自定义密钥
AI_API_KEY=你的 SiliconFlow 密钥
AI_BASE_URL=https://api.siliconflow.cn/v1/chat/completions
AI_MODEL=deepseek-ai/DeepSeek-V4.1-Flash
```

### 方式一：一键启动（推荐）

双击项目根目录的 [`start_project.bat`](start_project.bat)（内部调用 `start_project.ps1`），脚本会自动完成：

1. 检查 Node.js 环境；
2. 检测并启动 `MySQL84` 服务（未启动时尝试自动启动，建议以管理员身份运行）；
3. 首次运行时自动安装 `backend` 依赖（使用 npmmirror 镜像）；
4. 启动后端服务，待健康检查通过后自动打开导览页 http://localhost:9307/intro.html（由此进入前台或后台）。

若 9307 端口已有服务在运行，脚本会直接打开首页，不会重复启动。

### 方式二：手动启动

1. 启动 MySQL 服务（Windows）：

```powershell
Start-Service MySQL84
```

2. 安装依赖并重建数据库：

```bash
cd backend
npm install
node scripts/shan_init_db.js
```

3. 启动服务：

```bash
npm start
```

也可以直接双击项目根目录的 `start_backend.bat`（仅启动后端，不启动 MySQL、不自动打开浏览器）。

4. 访问地址：

- 前台首页：http://localhost:9307/index.html
- 后台登录：http://localhost:9307/admin/login.html
- 管理员注册：http://localhost:9307/admin/register.html（需邀请码，默认 `shan-admin-2026`）
- 数据库连接测试：http://localhost:9307/database.html
- 健康检查：http://localhost:9307/api/health

## 在线部署（GitHub 链接直接打开项目）

> GitHub Pages 只能托管静态文件，无法运行 Node.js 与 MySQL，因此本项目不使用 GitHub Pages，而是把后端（同时托管前端）部署到 **Render**，数据库使用 **云 MySQL**。部署完成后即可用一个公网链接打开完整项目。

### 1. 推送代码到 GitHub

```bash
git add -A
git commit -m "release: 部署准备"
git push -u origin master
```

仓库地址：https://github.com/shanhsha/shanhaisheng

### 2. 准备云数据库（以 TiDB Cloud Serverless 为例，免费）

1. 注册并登录 https://tidbcloud.com ，创建一个 Serverless 集群；
2. 在集群 Connect 面板获取 `Host`、`Port`（4000）、`User`、`Password`；
3. 初始化表结构与测试数据（二选一）：
   - 本地执行（环境变量优先级高于 `.env`，不会改动本地配置）：

```powershell
cd backend
$env:DB_HOST="gateway01.xxx.prod.aws.tidbcloud.com"
$env:DB_PORT="4000"
$env:DB_USER="xxxx.root"
$env:DB_PASSWORD="你的密码"
$env:DB_NAME="shan_portfolio"
$env:DB_SSL="true"
node scripts/shan_init_db.js
```

   - 或在 TiDB 控制台 SQL Editor 中依次执行 `backend/shan_database.md` 中的 SQL。

也可替换为 Aiven、Railway 等其它云 MySQL，需要 TLS 时设置 `DB_SSL=true`。

### 3. 部署到 Render

1. 用 GitHub 账号登录 https://render.com ；
2. 选择 **New + → Blueprint**，选中本仓库，Render 会自动读取根目录的 [`render.yaml`](render.yaml)；
3. 按提示填写环境变量：`DB_HOST`、`DB_PORT`、`DB_USER`、`DB_PASSWORD`、`DB_NAME`、`DB_SSL`、`AI_API_KEY`；
4. 点击 Deploy，等待构建完成，得到形如 `https://shanhaisheng-meituan.onrender.com` 的地址；
5. 在线访问：`https://你的地址/index.html`，后台：`https://你的地址/admin/login.html`。

说明：Render 免费实例 15 分钟无访问会休眠，首次打开约需 30–60 秒；`JWT_SECRET` 由 Render 自动生成。
数据库连接参数变化时，只需在 Render 控制台的 Environment 中修改并重新部署，无需改动代码。

## 测试账号

| 角色 | 用户名 | 密码 | 用途 |
| --- | --- | --- | --- |
| 管理员 | admin | admin123 | 后台登录、全部管理功能 |
| 普通用户 | shanhs | 123456 | 前台登录、收藏、下单 |

## 页面与功能

| 页面 | 主要功能 |
| --- | --- |
| index.html | 黄色定位搜索头部、15 个服务入口、双列商家瀑布流、AI 点餐助手 |
| list.html | 分类筛选、综合/评分/销量/配送排序、分页加载更多 |
| detail.html | URL `?id=` 传参、店铺信息、公告、热销/全部菜品 tab、评价摘要、收藏、加购、AI 推荐 |
| search.html | 关键词搜索、热门搜索、localStorage 搜索历史、空状态 |
| cart.html | 本地购物车、数量增减、总价联动、地址填写、提交订单 |
| orders.html | 订单列表、状态筛选、订单详情弹层 |
| login.html / register.html | 正则校验、错误提示、JWT 登录态 |
| profile.html | 用户信息、订单入口、收藏列表、退出登录 |
| intro.html | 项目导览：项目概况、功能亮点、技术栈、前台/后台入口（不计入前台 9 页） |
| admin/dashboard.html | 统计卡片 + Canvas 柱状图/环形图/折线图 |
| admin/shops.html 等 | 商家/菜品/用户列表、搜索、分页、新增、编辑、删除 |

## 参考对象与页面还原说明

- 还原路径：采用「高精度还原参考网站」路径，参考对象为 **美团外卖 H5**（移动端）。
- 参考截图：见 `docs/reference/`，包括 `meituan_home.png`（首页：定位、搜索、分类金刚区、限时优惠、商家列表）与 `meituan_login.png`（登录页：手机号 + 短信验证码表单）。
- 还原范围：首页的信息架构与视觉层级（顶部定位/搜索、分类金刚区、优惠位、商家卡片、底部导航）；其余页面按同一设计语言独立实现。
- 差异说明：页面结构、样式与交互代码均为独立实现，图片、商家、菜品、订单均为本地测试数据，未复制参考站点的素材与代码。

## 交互效果与动画清单

### JavaScript 交互（8 个）

| 效果 | 页面 | 触发方式 |
| --- | --- | --- |
| 收藏切换 | detail.html、profile.html | 点击收藏按钮，调用 /api/favorites 新增或取消收藏 |
| tab 选项卡 | detail.html | 点击「热销 / 全部 / 评价」切换 |
| 搜索过滤 | search.html、list.html | 输入关键词回车、点击热搜词 |
| 滚动监听 | 全站 | scroll 事件：吸顶阴影、返回顶部 |
| 本地存储 | search.html、cart.html、登录态 | localStorage 读写搜索历史、购物车、token |
| 表单校验 | login.html、register.html、cart.html | submit / input 事件实时校验 |
| 分页加载更多 | list.html | 点击「加载更多」按页请求 |
| 数量加减联动 | detail.html、cart.html | 事件委托点击「+ / −」，总价实时计算 |

### 动画（6 处，覆盖 canvas / transition / animation）

| 动画 | 位置 | 触发条件 | 时长 / 缓动 |
| --- | --- | --- | --- |
| 页面淡入 | 导览页内容 | 页面加载完成 | 0.45–0.5s ease，延迟 0.08–0.12s |
| 骨架屏脉冲 | 列表、详情加载态 | 数据请求未返回 | 1.3s ease 无限循环 |
| Toast 提示 | 全站操作反馈 | 登录、加购、收藏后 | 0.25s ease |
| 弹层滑入 | AI 点餐弹层、底部筛选面板 | 点击「小团」或筛选按钮 | 0.3s cubic-bezier(0.33, 1, 0.68, 1) |
| AI 加载点脉冲 | AI 点餐弹层加载态 | 点击推荐后等待接口返回 | 0.9s ease-in-out 无限循环 |
| 卡片按压反馈 | 商家、菜品卡片 | 按下或点击卡片 | 0.15–0.3s ease |

## 技术亮点与扩展技术

- 原生 Canvas 手写柱状图、环形图、折线图，动画与数据均来自统计接口，未引入 ECharts。
- JWT + bcrypt 鉴权：token 有效期 7 天，管理接口做 role 双重校验，401 前端统一拦截并跳转登录。
- AI 点餐助手：后端代理调用大模型，密钥仅存 `.env` 不下发前端；45 秒超时，失败自动降级为本地规则推荐，保证功能可用。
- 本地 SVG 雪碧图图标系统（单文件、100+ 次引用），图片/图标/字体全部本地，无任何 CDN。
- 移动端吸顶、返回顶部、收藏切换等原生交互；购物车单商家约束与起送价校验。
- 一键启动脚本（自动检测 MySQL、安装依赖、打开浏览器）与 Render 云端部署支持。

## 创新性与实用价值

- 完整还原外卖核心业务闭环：定位 → 浏览/搜索 → 加购 → 结算下单 → 订单查询，功能可真实操作。
- AI 点餐助手结合口味偏好与预算给出菜品建议，解决「选择困难」；接口不可用时自动降级，不中断点餐流程。
- 购物车按商家隔离、起送价与配送费实时计算，贴近真实业务规则。
- 后台仪表盘由真实订单/商家/分类数据驱动，可直接观察分类占比、订单状态分布与近 7 天订单趋势。

## 主要接口

完整参数与响应示例见 [`backend/shan_interface.md`](backend/shan_interface.md)，包括认证（注册/登录/me）、分类、商家、菜品、搜索、收藏、订单、AI 推荐、后台 CRUD 与统计共 29 个接口，统一返回：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

## 数据库

- 7 张表：`shan_users`、`shan_categories`、`shan_shops`、`shan_dishes`、`shan_orders`、`shan_order_items`、`shan_favorites`。
- 每张表含不少于 8 条业务测试数据，完整建表与 INSERT 语句见 [`backend/shan_database.md`](backend/shan_database.md)。
- 仅凭该文档或运行 `node scripts/shan_init_db.js` 即可在新机器重建数据库。

## 记录与规范

- 提示词记录：`shanhaisheng_prompt.md`（追加写入）。
- 接口记录：`backend/shan_interface.md`。
- 数据库记录：`backend/shan_database.md`。
- CSS 类名、JS 变量/函数名、数据表名统一以 `shan_` 开头；每个源码文件头部含姓名、学号、时间、大模型。
- 全站图片、图标、字体均为本地资源，无 CDN 与第三方库引用。

## 发布

- GitHub：https://github.com/shanhsha/shanhaisheng.git
- 在线地址：部署完成后填写（见「在线部署」章节，形如 `https://shanhaisheng-meituan.onrender.com/index.html`）
- 提交包不包含 `node_modules` 与 `.env`，克隆后按「本地运行」步骤即可启动。

## 提交物与打包

| 提交物 | 位置 / 说明 |
| --- | --- |
| 源码包 | `git archive` 导出，仅含 Git 跟踪文件，不含 `node_modules`、`.env` 与课程文档 |
| README / agents.md | 根目录 `readme.md`、`AGENTS.md` |
| 提示词记录 | `shanhaisheng_prompt.md`（10 条以上，含时间、模型、提示词全文与产出；提交时可重命名为 `24001010307-单海晟-prompt.md`） |
| 接口文档 | `backend/shan_interface.md`（32 个接口，含请求与响应示例；提交时可重命名为 `24001010307-单海晟-interface.md`） |
| 数据库文档 | `backend/shan_database.md`（仅凭该文档可重建数据库；提交时可重命名为 `24001010307-单海晟-database.md`） |
| 数据库导出 | `docs/shan_database_export.sql`（7 张表结构与全部测试数据） |
| 项目报告 | `docs/24001010307_report.doc`（含附录：JavaScript 效果与动画说明） |
| 运行截图 | `docs/report_shots/`（22 张，含前台 9 页、AI 点餐、后台 5 页与佐证图） |
| 参考截图 | `docs/reference/`（美团外卖首页、登录页） |

源码包打包命令（输出到上级目录，避免把无关文件打入包内）：

```powershell
git archive --format=zip -o "..\24001010307-单海晟.zip" HEAD
```

提交前将 `docs/shan_database_export.sql` 重命名为 `24001010307-单海晟.sql`；演示视频（MP4，1–3 分钟）与项目报告按附录 B 要求一并提交。
