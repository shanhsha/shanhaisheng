# 单海晟 · 全栈作品集

- 学号：24001010307
- 姓名：单海晟
- 项目类别：自选
- 技术栈：原生 HTML / CSS / JavaScript + Node.js / Express + MySQL

## 项目简介

本项目为课程全栈实践项目，前端使用原生 HTML、CSS、JavaScript 实现（不依赖任何第三方库、框架与 CDN），后端采用 Node.js + Express 的 RESTful + MVC 结构，数据库使用 MySQL。项目首页集中展示个人信息与全部已完成页面的导航入口。

## 目录结构

```
.
├── AGENTS.md                  # 项目开发规则
├── readme.md                  # 项目说明
├── shanhaisheng_prompt.md     # AI 开发指令记录
├── frontend/                  # 前端（express.static 托管）
│   ├── index.html
│   ├── css/shan_style.css
│   ├── js/shan_bg.js          # canvas 粒子背景动画
│   ├── js/shan_index.js       # 首页导航渲染
│   ├── fonts/                 # iconfont 图标（如有）
│   └── images/
└── backend/                   # 后端
    ├── server.js              # 服务入口，端口 9307
    ├── app.js                 # Express 装配
    ├── config/shan_db.js      # MySQL 连接池
    ├── controllers/
    ├── routes/
    ├── .env                   # 数据库凭据（已被 .gitignore 排除）
    ├── shan_interface.md      # 接口记录
    └── shan_database.md       # 数据库记录
```

## 本地运行

```bash
cd backend
npm install
npm start
```

启动后访问：

- 首页：http://localhost:9307/index.html
- 健康检查接口：http://localhost:9307/api/health

数据库连接凭据统一配置在 `backend/.env` 中的 `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`，不会提交到版本库。
