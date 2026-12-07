REM Name: Shan Haisheng
REM Student ID: 24001010307
REM Date: 2026-12-07
REM Model: DeepSeek-V4.1-Flash
REM Note: ASCII-only launcher. Real logic is in start_project.ps1 (UTF-8).

@echo off
title Shan Meituan Project Launcher
cd /d "%~dp0"

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start_project.ps1"
if errorlevel 1 (
  echo.
  echo Launch failed. See messages above.
  pause
)
