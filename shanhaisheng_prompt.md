# AI 开发指令记录

> 姓名：单海晟　学号：24001010307
> 说明：每次向 AI 发出开发指令后追加记录，格式：时间 | 提示词全文 | 大模型名称。

---

## 2026-11-30 14:23 | DeepSeek-V4.1-Flash

提示词全文：

```text
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名：单海晟、学号：24001010307、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号：24001010307、姓名：单海晟。
```

---

## 2026-11-30 14:27 | DeepSeek-V4.1-Flash

提示词全文：

```text
给我的主页来一个魔术风格，奇幻
```

---

## 2026-11-30 14:33 | DeepSeek-V4.1-Flash

提示词全文：

```text
三）运行和查看项目。
创建运行后台的bat文件，在根目录下。
（四）测试数据库链接（mysql数据库需要，sqllite不需要）。
创建database.html页面，输入用户名，密码，链接数据库，成功和错误都有提示
```

---

## 2026-12-03 09:30 | DeepSeek-V4.1-Flash

提示词全文：

```text
/spec 完成项目的规划，生成规划文档，暂不实际开发项目，我的项目名称是美团的模仿与制作，根据评分标准规划项目开发文档。
```

产出：`.trae/specs/plan-meituan-clone/spec.md`、`tasks.md`、`checklist.md`。

---

## 2026-12-03 09:50 | DeepSeek-V4.1-Flash

提示词全文：

```text
我的mysql怎么连接不上
```

产出：定位 MySQL84 服务未启动，执行 `Start-Service MySQL84` 后连接恢复。

---

## 2026-12-03 10:00 | DeepSeek-V4.1-Flash

提示词全文：

```text
启动项目
```

产出：启动后端 9307 端口并验证首页与数据库连接接口。

---

## 2026-12-03 10:20 | DeepSeek-V4.1-Flash

提示词全文：

```text
好的，开始实施吧
```

产出：按 `tasks.md` 开始实施美团模仿项目：数据库建表、后端接口、前台页面、后台管理与 AI 点餐助手。

---

## 2026-12-03 11:30 | DeepSeek-V4.1-Flash

提示词全文：

```text
继续
```

产出：完成 7 张数据表与种子数据、JWT 鉴权、公共接口、收藏与订单接口。

---

## 2026-12-03 14:00 | DeepSeek-V4.1-Flash

提示词全文：

```text
继续
```

产出：完成 9 个前台页面、本地图片素材、SVG 图标与移动端设计系统。

---

## 2026-12-03 16:00 | DeepSeek-V4.1-Flash

提示词全文：

```text
继续
```

产出：完成 5 个后台管理页面、Canvas 仪表盘图表与商家/菜品/用户 CRUD。

---

## 2026-12-03 18:00 | DeepSeek-V4.1-Flash

提示词全文：

```text
继续
```

产出：完成 AI 点餐助手联调（含超时降级）、接口文档、数据库文档与 README。

---

## 2026-12-03 20:00 | DeepSeek-V4.1-Flash

提示词全文：

```text
继续
```

产出：全链路自测、资源自查、Git 分功能提交与发布准备。

---

## 2026-12-07 13:45 | DeepSeek-V4.1-Flash

提示词全文：

```text
更新readme，做一个启动项目的文件
```

产出：新增一键启动脚本 start_project.bat（检查 Node.js、启动 MySQL84、安装依赖、启动服务并自动打开首页），更新 README 的目录结构与运行说明。

---

## 2026-12-07 14:10 | DeepSeek-V4.1-Flash

提示词全文：

```text
我想在github中有一个链接直接打开这个项目我应该怎么做
```

产出：说明 GitHub Pages 无法运行 Node/MySQL，改为 Render + 云 MySQL 部署方案；后端支持 PORT/DB_PORT/DB_SSL 环境变量，补齐 package.json 依赖，新增 render.yaml 与 README 在线部署章节。

---

## 2026-12-07 14:25 | DeepSeek-V4.1-Flash

提示词全文：

```text
按照这个里面的评分表都哪里有缺陷给我补全
```

产出：对照《高级网页设计 I 三级项目实验指导书》评分表逐项自查并补全：新增 docs/reference/ 美团首页与登录页参考截图、docs/shan_database_export.sql 数据库导出、README 参考还原说明/JS 与动画清单/技术亮点/创新性/提交物打包章节；详情页与个人中心改为语义化 header；AGENTS.md 补充代码风格约定。

---

## 2026-12-07 14:40 | DeepSeek-V4.1-Flash

提示词全文：

```text
需要
```

产出：新增项目导览页 frontend/intro.html（项目概况、数据概览、功能亮点、技术栈、前台/后台入口），补充 shan_intro 系列样式与动画，并在首页页脚、README 与 AGENTS.md 中加入入口说明。

---

## 2026-12-07 15:00 | DeepSeek-V4.1-Flash

提示词全文：

```text
立即：① 提交并推送本次全部改动；② 把 CSS 改名为`shanhaisheng.css` （全站替换引用）；③ 补一个后台注册页或写一份兼容性/接口测试记录。
```

产出：CSS 重命名为 shanhaisheng.css / shanhaisheng_admin.css 并全站替换引用；新增 docs/test_record.md（15 项接口测试、401 拦截、375/430/480 视口兼容性测试）；提交并推送全部改动到 GitHub。

---

## 2026-12-07 15:20 | DeepSeek-V4.1-Flash

提示词全文：

```text
我的启动文件无法正常启动到首页
```

产出：定位到 UTF-8 批处理中的中文注释导致 cmd 按代码页解析错位、脚本中断；改为 ASCII 编码的 start_project.bat 启动器 + UTF-8 BOM 的 start_project.ps1 逻辑（启动服务并等待健康检查通过后再打开首页），start_backend.bat 同步改为纯 ASCII；已实测启动成功、首页可访问。

---

## 2026-12-07 15:35 | DeepSeek-V4.1-Flash

提示词全文：

```text
我的启动项目打开的不应该是导览页吗
```

产出：将一键启动脚本、已在运行分支的健康检查后跳转地址统一改为 intro.html（项目导览页），更新启动提示与 README 说明；实测启动后打开导览页。
