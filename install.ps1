#requires -version 5.1
<#
Capy Desktop 简体中文汉化补丁 - 安装脚本
用法:
  powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1
  powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1 -AppDir "C:\Path\To\Capy"
  powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1 -RendererOnly
  powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1 -Force
#>
[CmdletBinding()]
param(
  [string]$AppDir = "",
  [switch]$Force,
  [switch]$RendererOnly,
  [switch]$SkipRunningCheck
)

$ErrorActionPreference = "Stop"
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackupDir = Join-Path $env:LOCALAPPDATA "Capy-ZH-CN\backup"
$MetaFile = Join-Path $BackupDir "meta.json"
$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$StartTag = "<!-- capy-zh:start -->"
$EndTag = "<!-- capy-zh:end -->"
$ScriptTag = '<script src="/l10n-zh.js" data-capy-zh></script>'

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

function Get-AsarVersion([string]$AsarPath) {
  try {
    $fs = [System.IO.File]::OpenRead($AsarPath)
    try {
      $br = New-Object System.IO.BinaryReader($fs)
      $null = $br.ReadUInt32()
      $headerSize = $br.ReadUInt32()
      $null = $br.ReadUInt32()
      $jsonSize = $br.ReadUInt32()
      $json = [System.Text.Encoding]::UTF8.GetString($br.ReadBytes([int]$jsonSize))
      $h = $json | ConvertFrom-Json
      $pkg = $h.files.'package.json'
      if (-not $pkg) { return "" }
      $off = 8 + [int64]$headerSize + [int64]$pkg.offset
      $null = $fs.Seek($off, [System.IO.SeekOrigin]::Begin)
      $txt = [System.Text.Encoding]::UTF8.GetString($br.ReadBytes([int]$pkg.size))
      $p = $txt | ConvertFrom-Json
      return [string]$p.version
    } finally { $fs.Dispose() }
  } catch { return "" }
}

function Test-CapyRunning {
  return [bool](Get-Process -Name "Capy" -ErrorAction SilentlyContinue)
}

$AppDir = Find-AppDir $AppDir
if (-not $AppDir) { Fail "找不到 Capy 安装目录，请用 -AppDir 指定（例如 -AppDir `"$env:LOCALAPPDATA\Programs\Capy`"）" }
Write-Step "Capy 目录: $AppDir"

$AsarPath = Join-Path $AppDir "resources\app.asar"
$ShellPath = Join-Path $AppDir "resources\renderer\_shell.html"
$RendererDir = Join-Path $AppDir "resources\renderer"
$AssetsDir = Join-Path $RendererDir "assets"
$LocalePath = Join-Path $AppDir "locales\zh-CN.pak"

$ver = Get-AsarVersion $AsarPath
Write-Step "Capy 版本: $ver"
if ($ver -and $ver -ne "0.14.1") {
  Write-Warn2 "本补丁针对 0.14.1 制作，当前版本 $ver 可能不兼容。"
  if (-not $Force) { Fail "如仍要继续，请加 -Force 参数。" }
}

New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
$bakShell = Join-Path $BackupDir "_shell.html"
$bakAsar = Join-Path $BackupDir "app.asar"
$metaVersion = ""
$metaHadPak = $false
if (Test-Path -LiteralPath $MetaFile) {
  try {
    $meta = Get-Content -LiteralPath $MetaFile -Raw | ConvertFrom-Json
    $metaVersion = [string]$meta.version
    $metaHadPak = [bool]$meta.hadPak
  } catch {}
}
$shellText = [System.IO.File]::ReadAllText($ShellPath, [System.Text.Encoding]::UTF8)
$isPatched = ($shellText -match [regex]::Escape($StartTag))
if (-not $isPatched) {
  try {
    $asarText = [System.IO.File]::ReadAllText($AsarPath, [System.Text.Encoding]::UTF8)
    if ($asarText -match "CAPY-ZH-CN-BOOTSTRAP") { $isPatched = $true }
  } catch {}
}
$needBackup = (-not (Test-Path -LiteralPath $bakShell)) -or (-not (Test-Path -LiteralPath $bakAsar)) -or ($metaVersion -and $metaVersion -ne $ver)
$hadPak = $metaHadPak
if ($needBackup) {
  if ($isPatched) {
    Write-Warn2 "检测到已安装旧版补丁（备份版本 $metaVersion，当前版本 $ver），跳过备份以免覆盖原始文件。"
  } else {
    Copy-Item -LiteralPath $ShellPath -Destination $bakShell -Force
    Copy-Item -LiteralPath $AsarPath -Destination $bakAsar -Force
    $hadPak = Test-Path -LiteralPath $LocalePath
    Write-Ok "已备份当前版本 ($ver) 的 _shell.html 和 app.asar"
  }
}
if ((-not (Test-Path -LiteralPath $bakShell)) -or (-not (Test-Path -LiteralPath $bakAsar))) {
  Fail "缺少原始文件备份，无法继续。"
}
@{ version = $ver; hadPak = $hadPak; installedAt = (Get-Date).ToString("o") } | ConvertTo-Json | Set-Content -LiteralPath $MetaFile -Encoding UTF8

# 1. 渲染进程脚本
Copy-Item -LiteralPath (Join-Path $ScriptDir "l10n-zh.js") -Destination (Join-Path $RendererDir "l10n-zh.js") -Force
if (Test-Path -LiteralPath (Join-Path $AssetsDir "l10n-zh.js")) { Remove-Item -LiteralPath (Join-Path $AssetsDir "l10n-zh.js") -Force }
Write-Ok "已复制渲染进程汉化脚本"

# 2. 注入 _shell.html
$html = [System.IO.File]::ReadAllText($ShellPath, [System.Text.Encoding]::UTF8)
$pattern = [regex]::Escape($StartTag) + ".*?" + [regex]::Escape($EndTag)
$html = [regex]::Replace($html, $pattern, "")
$block = $StartTag + $ScriptTag + $EndTag
if ($html -match "</body>") {
  $html = [regex]::Replace($html, "</body>", ($block + "</body>"), [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
} else {
  $html = $html + $block
}
[System.IO.File]::WriteAllText($ShellPath, $html, $Utf8NoBom)
Write-Ok "已注入 _shell.html"

# 3. Chromium 中文语言包
if (Test-Path -LiteralPath (Join-Path $ScriptDir "zh-CN.pak")) {
  Copy-Item -LiteralPath (Join-Path $ScriptDir "zh-CN.pak") -Destination $LocalePath -Force
  Write-Ok "已安装 zh-CN.pak"
}

# 4. 主进程引导（托盘菜单 / 对话框 / 通知）
$closedCapy = $false
if (-not $RendererOnly) {
  if ((Test-CapyRunning) -and (-not $SkipRunningCheck)) {
    if ($Force) {
      Write-Step "正在关闭 Capy..."
      Get-Process -Name "Capy" -ErrorAction SilentlyContinue | Stop-Process -Force
      Start-Sleep -Milliseconds 1500
      $closedCapy = $true
    } else {
      Write-Warn2 "Capy 正在运行，跳过主进程汉化（托盘菜单/对话框）。请完全退出 Capy 后重新运行本脚本，或加 -Force 自动关闭。"
    }
  }
  if ((-not (Test-CapyRunning)) -or $SkipRunningCheck) {
    $node = Get-Command node -ErrorAction SilentlyContinue
    if ($node) {
      & node (Join-Path $ScriptDir "patch-asar.js") patch $AsarPath (Join-Path $ScriptDir "main-bootstrap.js")
      if ($LASTEXITCODE -ne 0) { Fail "主进程补丁失败" }
      Write-Ok "已写入主进程汉化引导"
    } else {
      Write-Warn2 "未找到 node，跳过主进程汉化。"
    }
  }
}

Write-Ok "汉化补丁安装完成。重新打开 Capy 即可看到中文界面。"
Write-Host "  还原: powershell -NoProfile -ExecutionPolicy Bypass -File `"$(Join-Path $ScriptDir 'restore.ps1')`""
if ($closedCapy) {
  Write-Step "正在重新启动 Capy..."
  Start-Process -FilePath (Join-Path $AppDir "Capy.exe")
}
