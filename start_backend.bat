REM 姓名：单海晟
REM 学号：24001010307
REM 时间：2026-11-30
REM 大模型：DeepSeek-V4.1-Flash
REM 说明：双击运行后端服务（自动安装依赖并启动 Node.js，端口 9307）。

@echo off
chcp 65001 >nul
title Shan Portfolio Backend
cd /d "%~dp0backend"

if not exist node_modules (
  echo [1/2] Installing backend dependencies...
  call npm install --registry=https://registry.npmmirror.com --no-audit --no-fund
  if errorlevel 1 goto :failed
) else (
  echo [1/2] Dependencies already installed.
)

echo [2/2] Starting backend server at http://localhost:9307 ...
node server.js
goto :end

:failed
echo Dependency installation failed. Please run "npm install" in the backend folder manually.

:end
pause
