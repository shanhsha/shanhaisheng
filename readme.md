# 单海晟的美团模仿与制作

- 姓名：单海晟
- 学号：24001010307
- 项目名称：单海晟的美团模仿与制作
- 项目类别：模仿类（美团外卖 H5）
- 技术栈：原生 HTML5 / CSS3 / JavaScript（ES6+）+ Node.js / Express + MySQL
- 发布仓库：https://github.com/shanhsha/shanhaisheng.git
- 本地访问：http://localhost:9307/index.html

## 项目简介

本项目以美团外卖 H5 为参考对象，完成一个移动端（设计宽度 375–430）外卖点餐网站：首页、商家列表、商家详情、搜索、购物车、订单、登录、注册、个人中心共 9 个前台页面，以及商家、菜品、用户管理与数据仪表盘共 5 个后台页面。前端全部使用原生技术实现，不引入任何第三方库、框架或 CDN；后端提供 29 个 RESTful 风格接口，数据来自 MySQL；并接入大模型实现「AI 点餐助手」。

## 技术架构

| 层次 | 技术选型 | 说明 |
| --- | --- | --- |
| 前端 | 原生 HTML / CSS / JavaScript | 移动端 480px 容器居中，统一设计变量与组件 |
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
├── start_project.bat            # Windows 一键启动项目（推荐）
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
│   ├── admin/                   # 后台页面
│   │   ├── login.html
│   │   ├── dashboard.html
│   │   ├── shops.html
│   │   ├── dishes.html
│   │   └── users.html
│   ├── css/shan_style.css       # 前台设计系统
│   ├── css/shan_admin.css       # 后台设计系统
│   ├── js/                      # 公共脚本与页面脚本
│   ├── images/                  # 本地图片与 SVG 图标
│   └── fonts/                   # 本地字体（预留）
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

双击项目根目录的 [`start_project.bat`](start_project.bat)，脚本会自动完成：

1. 检查 Node.js 环境；
2. 检测并启动 `MySQL84` 服务（未启动时尝试自动启动，建议以管理员身份运行）；
3. 首次运行时自动安装 `backend` 依赖（使用 npmmirror 镜像）；
4. 启动后端服务并自动打开 http://localhost:9307/index.html。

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
| index.html | 定位、搜索入口、8 个分类金刚区、轮播、限时优惠、推荐商家、AI 点餐助手 |
| list.html | 分类筛选、综合/评分/销量/配送排序、分页加载更多 |
| detail.html | URL `?id=` 传参、店铺信息、公告、热销/全部菜品 tab、评价摘要、收藏、加购、AI 推荐 |
| search.html | 关键词搜索、热门搜索、localStorage 搜索历史、空状态 |
| cart.html | 本地购物车、数量增减、总价联动、地址填写、提交订单 |
| orders.html | 订单列表、状态筛选、订单详情弹层 |
| login.html / register.html | 正则校验、错误提示、JWT 登录态 |
| profile.html | 用户信息、订单入口、收藏列表、退出登录 |
| admin/dashboard.html | 统计卡片 + Canvas 柱状图/环形图/折线图 |
| admin/shops.html 等 | 商家/菜品/用户列表、搜索、分页、新增、编辑、删除 |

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
