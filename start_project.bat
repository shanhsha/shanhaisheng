REM 姓名：单海晟
REM 学号：24001010307
REM 时间：2026-12-07
REM 大模型：DeepSeek-V4.1-Flash
REM 说明：一键启动项目：检查 Node.js、启动 MySQL84、安装依赖、启动后端并自动打开首页。

@echo off
chcp 65001 >nul
title 单海晟的美团模仿与制作 - 一键启动
cd /d "%~dp0"

echo ==========================================
echo    单海晟的美团模仿与制作
echo    学号：24001010307
echo ==========================================
echo.

REM ---------- 1. 检查 Node.js ----------
where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js，请先安装 Node.js 18 及以上版本后重试。
  goto :end
)
echo [1/4] Node.js 环境正常。

REM ---------- 2. 启动 MySQL ----------
sc query MySQL84 2>nul | findstr /I "RUNNING" >nul
if errorlevel 1 (
  echo [2/4] MySQL84 未运行，正在尝试启动...
  net start MySQL84 >nul 2>nul
  if errorlevel 1 (
    echo [警告] MySQL84 启动失败。
    echo        请右键选择“以管理员身份运行”本脚本，或手动执行：Start-Service MySQL84
  ) else (
    echo [2/4] MySQL84 启动成功。
  )
) else (
  echo [2/4] MySQL84 已在运行。
)

REM ---------- 3. 检查并安装后端依赖 ----------
if not exist "backend\node_modules" (
  echo [3/4] 正在安装后端依赖，首次运行耗时较长，请稍候...
  pushd backend
  call npm install --registry=https://registry.npmmirror.com --no-audit --no-fund
  if errorlevel 1 (
    popd
    echo [错误] 依赖安装失败，请进入 backend 目录手动执行 npm install。
    goto :end
  )
  popd
  echo [3/4] 后端依赖安装完成。
) else (
  echo [3/4] 后端依赖已存在，跳过安装。
)

REM ---------- 4. 启动服务并打开浏览器 ----------
netstat -ano | findstr ":9307" | findstr "LISTENING" >nul
if not errorlevel 1 (
  echo [4/4] 检测到 9307 端口已在运行，直接打开前台首页。
  start "" "http://localhost:9307/index.html"
  goto :end
)

echo [4/4] 正在启动后端服务：http://localhost:9307
echo       前台：http://localhost:9307/index.html
echo       后台：http://localhost:9307/admin/login.html
echo       关闭本窗口或按 Ctrl+C 可停止服务。
echo.
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process 'http://localhost:9307/index.html'"
pushd backend
node server.js
popd

:end
echo.
pause
