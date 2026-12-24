#requires -version 5.1
<#
Capy Desktop 简体中文汉化补丁 - 还原脚本
用法:
  powershell -NoProfile -ExecutionPolicy Bypass -File restore.ps1
  powershell -NoProfile -ExecutionPolicy Bypass -File restore.ps1 -AppDir "C:\Path\To\Capy" -Force
#>
[CmdletBinding()]
param(
  [string]$AppDir = "",
  [switch]$Force
)

$ErrorActionPreference = "Stop"
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}

$BackupDir = Join-Path $env:LOCALAPPDATA "Capy-ZH-CN\backup"
$MetaFile = Join-Path $BackupDir "meta.json"
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$StartTag = "<!-- capy-zh:start -->"
$EndTag = "<!-- capy-zh:end -->"

function Write-Step([string]$m) { Write-Host "• $m" -ForegroundColor Cyan }
function Write-Ok([string]$m) { Write-Host "✓ $m" -ForegroundColor Green }
function Write-Warn2([string]$m) { Write-Host "! $m" -ForegroundColor Yellow }
function Fail([string]$m) { Write-Host "✗ $m" -ForegroundColor Red; exit 1 }

function Normalize-AppDir([string]$Dir) {
  if ([string]::IsNullOrWhiteSpace($Dir)) { return "" }
  $p = $Dir.Trim().Trim('"')
  if ($p.ToLowerInvariant().EndsWith(".exe")) { $p = Split-Path -Parent $p }
  try { return [System.IO.Path]::GetFullPath($p) } catch { return $p }
}
function Test-ValidAppDir([string]$Dir) {
  if ([string]::IsNullOrWhiteSpace($Dir)) { return $false }
  return ((Test-Path -LiteralPath (Join-Path $Dir "resources\app.asar") -PathType Leaf) -and
          (Test-Path -LiteralPath (Join-Path $Dir "resources\renderer\_shell.html") -PathType Leaf))
}
function Find-AppDir([string]$Explicit) {
  $cand = @()
  if ($Explicit) { $cand += (Normalize-AppDir $Explicit) }
  if ($env:CAPY_APP_DIR) { $cand += (Normalize-AppDir $env:CAPY_APP_DIR) }
  $cand += (Join-Path $env:LOCALAPPDATA "Programs\Capy")
  if ($env:ProgramFiles) { $cand += (Join-Path $env:ProgramFiles "Capy") }
  if (${env:ProgramFiles(x86)}) { $cand += (Join-Path ${env:ProgramFiles(x86)} "Capy") }
  foreach ($c in $cand) { if (Test-ValidAppDir $c) { return $c } }
  return ""
}

$AppDir = Find-AppDir $AppDir
if (-not $AppDir) { Fail "找不到 Capy 安装目录，请用 -AppDir 指定。" }
Write-Step "Capy 目录: $AppDir"

$AsarPath = Join-Path $AppDir "resources\app.asar"
$ShellPath = Join-Path $AppDir "resources\renderer\_shell.html"
$ScriptPath = Join-Path $AppDir "resources\renderer\l10n-zh.js"
$LegacyScriptPath = Join-Path $AppDir "resources\renderer\assets\l10n-zh.js"
$LocalePath = Join-Path $AppDir "locales\zh-CN.pak"

if (Get-Process -Name "Capy" -ErrorAction SilentlyContinue) {
  if ($Force) {
    Write-Step "正在关闭 Capy..."
    Get-Process -Name "Capy" -ErrorAction SilentlyContinue | Stop-Process -Force
    Start-Sleep -Milliseconds 1500
  } else {
    Fail "Capy 正在运行，请先完全退出 Capy（包括托盘图标），或加 -Force 自动关闭。"
  }
}

$bakShell = Join-Path $BackupDir "_shell.html"
$bakAsar = Join-Path $BackupDir "app.asar"
if (Test-Path -LiteralPath $bakShell) {
  Copy-Item -LiteralPath $bakShell -Destination $ShellPath -Force
  Write-Ok "已还原 _shell.html"
} else {
  $html = [System.IO.File]::ReadAllText($ShellPath, [System.Text.Encoding]::UTF8)
  $pattern = [regex]::Escape($StartTag) + ".*?" + [regex]::Escape($EndTag)
  $html = [regex]::Replace($html, $pattern, "")
  [System.IO.File]::WriteAllText($ShellPath, $html, $Utf8NoBom)
  Write-Ok "已移除 _shell.html 注入"
}
if (Test-Path -LiteralPath $bakAsar) {
  Copy-Item -LiteralPath $bakAsar -Destination $AsarPath -Force
  Write-Ok "已还原 app.asar"
}
if (Test-Path -LiteralPath $ScriptPath) {
  Remove-Item -LiteralPath $ScriptPath -Force
  Write-Ok "已删除 l10n-zh.js"
}
if (Test-Path -LiteralPath $LegacyScriptPath) {
  Remove-Item -LiteralPath $LegacyScriptPath -Force
}
$hadPak = $false
if (Test-Path -LiteralPath $MetaFile) {
  try { $meta = Get-Content -LiteralPath $MetaFile -Raw | ConvertFrom-Json; $hadPak = [bool]$meta.hadPak } catch {}
}
if (-not $hadPak -and (Test-Path -LiteralPath $LocalePath)) {
  Remove-Item -LiteralPath $LocalePath -Force
  Write-Ok "已删除 zh-CN.pak"
}
Write-Ok "已还原为英文原版。"
