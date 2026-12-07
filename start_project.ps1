﻿# 姓名：单海晟
# 学号：24001010307
# 时间：2026-12-07
# 大模型：DeepSeek-V4.1-Flash
# 说明：一键启动脚本：检查 Node.js、启动 MySQL84、安装依赖、启动后端，健康检查通过后自动打开项目导览页。

$ErrorActionPreference = 'Continue'
Set-Location -Path $PSScriptRoot

Write-Host '=========================================='
Write-Host '   单海晟的美团模仿与制作'
Write-Host '   学号：24001010307'
Write-Host '=========================================='
Write-Host ''

# 1. 检查 Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host '[错误] 未检测到 Node.js，请先安装 Node.js 18 及以上版本后重试。' -ForegroundColor Red
  Read-Host '按回车键退出'
  exit 1
}
Write-Host '[1/4] Node.js 环境正常。'

# 2. 启动 MySQL
$shanMysql = Get-Service -Name 'MySQL84' -ErrorAction SilentlyContinue
if (-not $shanMysql) {
  Write-Host '[警告] 未找到 MySQL84 服务，请确认 MySQL 已安装并启动。' -ForegroundColor Yellow
} elseif ($shanMysql.Status -ne 'Running') {
  Write-Host '[2/4] MySQL84 未运行，正在尝试启动...'
  try {
    Start-Service -Name 'MySQL84' -ErrorAction Stop
    Write-Host '[2/4] MySQL84 启动成功。'
  } catch {
    Write-Host '[警告] MySQL84 启动失败，请以管理员身份运行本脚本，或手动执行：Start-Service MySQL84' -ForegroundColor Yellow
  }
} else {
  Write-Host '[2/4] MySQL84 已在运行。'
}

# 3. 检查并安装后端依赖
$shanBackend = Join-Path $PSScriptRoot 'backend'
if (-not (Test-Path (Join-Path $shanBackend 'node_modules'))) {
  Write-Host '[3/4] 正在安装后端依赖，首次运行耗时较长，请稍候...'
  Push-Location $shanBackend
  & npm install --registry=https://registry.npmmirror.com --no-audit --no-fund
  $shanInstallCode = $LASTEXITCODE
  Pop-Location
  if ($shanInstallCode -ne 0) {
    Write-Host '[错误] 依赖安装失败，请进入 backend 目录手动执行 npm install。' -ForegroundColor Red
    Read-Host '按回车键退出'
    exit 1
  }
  Write-Host '[3/4] 后端依赖安装完成。'
} else {
  Write-Host '[3/4] 后端依赖已存在，跳过安装。'
}

# 4. 启动服务并打开浏览器
function Test-ShanHealth {
  try {
    $shanRes = Invoke-RestMethod -Uri 'http://localhost:9307/api/health' -TimeoutSec 3
    return ($shanRes.code -eq 0)
  } catch {
    return $false
  }
}

if (Test-ShanHealth) {
  Write-Host '[4/4] 服务已在运行，正在打开项目导览页...'
  Start-Process 'http://localhost:9307/intro.html'
  Start-Sleep -Seconds 1
  exit 0
}

$shanOccupied = Get-NetTCPConnection -LocalPort 9307 -State Listen -ErrorAction SilentlyContinue
if ($shanOccupied) {
  Write-Host '[错误] 9307 端口已被其他程序占用，请关闭占用程序后重试。' -ForegroundColor Red
  Read-Host '按回车键退出'
  exit 1
}

Write-Host '[4/4] 正在启动后端服务：http://localhost:9307'
Write-Host '      前台：http://localhost:9307/index.html'
Write-Host '      后台：http://localhost:9307/admin/login.html'
Write-Host '      服务就绪后会自动打开项目导览页；关闭本窗口或按 Ctrl+C 可停止服务。'
Write-Host ''

$shanWatcher = Start-Job -ScriptBlock {
  for ($i = 0; $i -lt 60; $i++) {
    try {
      Invoke-WebRequest -Uri 'http://localhost:9307/api/health' -UseBasicParsing -TimeoutSec 2 | Out-Null
      Start-Process 'http://localhost:9307/intro.html'
      return
    } catch {
      Start-Sleep -Milliseconds 500
    }
  }
}

Push-Location $shanBackend
& node server.js
$shanNodeCode = $LASTEXITCODE
Pop-Location

Remove-Job -Job $shanWatcher -Force -ErrorAction SilentlyContinue
Write-Host ''
if ($shanNodeCode -ne 0) {
  Write-Host '[错误] 后端启动失败，请查看上方错误信息。' -ForegroundColor Red
  Write-Host '       常见原因：MySQL 未启动、backend\.env 数据库密码错误、9307 端口被占用。' -ForegroundColor Yellow
}
Write-Host '服务已停止。'
Read-Host '按回车键退出'
