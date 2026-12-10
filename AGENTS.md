# 项目开发规则

## 项目信息

- 项目名称：单海晟的美团模仿与制作
- 学员：单海晟　学号：24001010307
- 选题：模仿类（美团外卖 H5），移动端设计宽度 375–430，容器最大宽度 480
- 前台页面（9 个）：`index.html`、`list.html`、`detail.html`、`search.html`、`cart.html`、`orders.html`、`login.html`、`register.html`、`profile.html`
- 后台页面（6 个）：`admin/login.html`、`admin/register.html`、`admin/dashboard.html`、`admin/shops.html`、`admin/dishes.html`、`admin/users.html`
- `database.html` 仅作为数据库连接测试工具，不计入前台页面数量，不放入前台导航
- `intro.html` 为项目导览入口页，不直接进入外卖 App，不计入前台页面数量

## 视觉规范

- 主色：美团黄 `#FFD100`；深色 `#1F1F1F`；页面背景 `#F4F5F7`；卡片白色、圆角 12px
- 间距：8 / 12 / 16px；移动端页面容器最大宽度 480px 并居中
- 图片、图标全部本地：`frontend/images/`；图标统一使用 `shan_icons.svg` 雪碧图
- 禁止使用带文字的截图充当页面图片

## 项目结构与技术栈

### 前端：frontend/ 目录
- 使用原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接。
- 目录结构：`frontend/` 下建立 `css/`、`js/`、`fonts/`、`images/` 子目录。
- `fonts/` 用于存放 iconfont 图标文件（如有）。

### 后端：backend/ 目录
- 技术栈：Node.js + Express，采用 RESTful + MVC 风格。
- 所有接口以 `/api/` 为前缀，端口固定为 `9307`。
- 使用 `express.static` 托管 `frontend/` 目录。
- 后端需支持所有跨域访问。
- 依赖安装：优先 `cnpm i 包名`；失败或超时则使用 `npm i 包名`。

### 数据库
- 使用 MySQL，连接凭据统一写入 `backend/.env`，变量名为：
  `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`。
- 凭据不得出现在代码或本文件中；`.env` 同时加入 `.gitignore`。
- 根据后端需求自行建立和修改数据库表；每张表建立后，插入至少 8 条有真实业务意义的测试数据。

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `shan_` 开头。
- 每个文件头部包含注释块：
  - 姓名：单海晟
  - 学号：24001010307
  - 时间：yyyy-mm-dd
  - 大模型：{本次使用的大模型名称}

## 代码风格
- 前端：2 空格缩进；字符串统一单引号；语句以分号结尾；脚本置于立即执行函数内并启用 `'use strict'`，避免全局变量。
- CSS：采用 BEM 命名（块`__`元素`--`修饰），颜色、间距、圆角统一使用 `:root` 设计变量。
- 后端：CommonJS 模块，2 空格缩进；异步逻辑使用 `async/await` + `try/catch`，统一通过 `shan_response` 工具返回。
- 注释：每个文件头部保留统一注释块；关键业务逻辑用行内注释说明意图。

## 记录文件（一律追加写入，禁止覆盖已有内容）
- `shanhaisheng_prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称。
- `backend/shan_interface.md`：每次创建或修改接口后，追加记录：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间。
- `backend/shan_database.md`：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），要求仅凭此文件即可在新机器上完整重建数据库。

## 统一响应格式
```json
{ "code": 0, "msg": "提示信息", "data": {} }
```
- `code = 0` 表示成功，非 0 表示失败。

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）。
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外。
