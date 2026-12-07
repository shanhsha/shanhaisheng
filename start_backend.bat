REM Name: Shan Haisheng
REM Student ID: 24001010307
REM Date: 2026-11-30
REM Model: DeepSeek-V4.1-Flash
REM Note: Start backend only (no MySQL service check, no browser).

@echo off
chcp 65001 >nul
title Shan Meituan Backend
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
