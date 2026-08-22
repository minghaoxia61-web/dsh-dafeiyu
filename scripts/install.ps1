<#
.SYNOPSIS
  安装“大肥鱼双形态桌宠”到 DeepSeek Harness (DSH) 的 profile。

.DESCRIPTION
  脚本做三件事（全部幂等，可重复执行）：
    1. 在 <DSH DshHome>\profiles\node_modules 下创建指向本仓库的 junction；
    2. 在 <profile>\cordis.patch.yml 中注册插件条目；
    3. 可选 (-SetupPet) 在 pet/ 下创建 Python 虚拟环境并安装依赖。

.PARAMETER Profile
  DSH profile 名，默认 desktop（DSH Desktop 使用）。命令行 dsh web 用户可传 web。

.PARAMETER DshHome
  DSH DshHome 目录，默认 %USERPROFILE%\.dsh。

.PARAMETER SetupPet
  同时准备桌宠的 Python 环境（venv + pip 安装 PySide6 等依赖）。
  桌宠程序已随插件包自带（pet/ 目录），首次安装建议带上此参数。

.PARAMETER Python
  用于创建 venv 的 python 解释器，默认 "python"（需 Python 3.11+）。

.PARAMETER PipIndex
  pip 镜像源，例如 https://pypi.tuna.tsinghua.edu.cn/simple （国内用户建议）。

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\install.ps1 -SetupPet -PipIndex https://pypi.tuna.tsinghua.edu.cn/simple

.NOTES
  安装后需要完全退出并重新打开 DSH Desktop 才会生效。
#>
param(
    [string]$Profile = "desktop",
    [string]$DshHome = "",
    [switch]$SetupPet,
    [string]$Python = "python",
    [string]$PipIndex = ""
)

$ErrorActionPreference = "Stop"

# 仓库根目录（脚本位于 scripts/ 下）
$RepoRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot ".."))

if (-not $DshHome) { $DshHome = Join-Path $env:USERPROFILE ".dsh" }
if (-not (Test-Path $DshHome)) { throw "未找到 DSH DshHome: $DshHome" }

$ProfilesNodeModules = Join-Path $DshHome "profiles\node_modules"
$ProfileDir = Join-Path $DshHome "profiles\$Profile"
if (-not (Test-Path $ProfileDir)) { throw "未找到 DSH profile: $ProfileDir（请检查 -Profile 参数）" }
if (-not (Test-Path $ProfilesNodeModules)) { throw "未找到 $ProfilesNodeModules" }

Write-Host "==> DSH DshHome : $DshHome"
Write-Host "==> Profile  : $ProfileDir"

# ---------- 1. junction ----------
$Link = Join-Path $ProfilesNodeModules "dsh-plugin-dafeiyu-pet"
if (Test-Path $Link) {
    $item = Get-Item $Link -Force
    if ($item.LinkType -ne "Junction") { throw "$Link 已存在但不是 junction，请先手动处理" }
    $linkTarget = [System.IO.Path]::GetFullPath([string]$item.Target)
    $repoFull = [System.IO.Path]::GetFullPath($RepoRoot)
    if ([string]::Equals($linkTarget, $repoFull, [System.StringComparison]::OrdinalIgnoreCase)) {
        Write-Host "==> junction 已就绪: $Link"
    } else {
        Write-Host "==> 重新指向 junction: $Link -> $RepoRoot"
        cmd /c rmdir "`"$Link`"" | Out-Null
        if (Test-Path $Link) { throw "移除旧 junction 失败" }
        New-Item -ItemType Junction -Path $Link -Target $RepoRoot | Out-Null
    }
} else {
    New-Item -ItemType Junction -Path $Link -Target $RepoRoot | Out-Null
    Write-Host "==> 已创建 junction: $Link -> $RepoRoot"
}

# ---------- 2. 依赖链接（node_modules） ----------
# 本插件 import @deepseek-ai/schemastery 与 @deepseek-ai/dsh-settings。
# 本地安装（junction）时它们不在仓库内，链接到 profile 已安装的副本即可；
# 若以后通过 npm 安装（有真实 node_modules），此步自动跳过。
$PluginNodeModules = Join-Path $RepoRoot "node_modules\@deepseek-ai"
foreach ($dep in @("schemastery", "dsh-settings")) {
    $depLink = Join-Path $PluginNodeModules $dep
    $depTarget = Join-Path $ProfilesNodeModules "@deepseek-ai\$dep"
    if (Test-Path $depLink) {
        $depItem = Get-Item $depLink -Force
        if ($depItem.LinkType -eq "Junction") { Write-Host "==> 依赖已链接: $dep" }
        else { Write-Host "==> 依赖已存在（非 junction，跳过）: $dep" }
    } elseif (Test-Path $depTarget) {
        New-Item -ItemType Directory -Force -Path $PluginNodeModules | Out-Null
        New-Item -ItemType Junction -Path $depLink -Target $depTarget | Out-Null
        Write-Host "==> 已链接依赖: $dep"
    } else {
        Write-Host "==> 警告: profile 中未找到 $dep，请确认 DSH 依赖完整"
    }
}

# ---------- 3. cordis.patch.yml 条目 ----------
$Patch = Join-Path $ProfileDir "cordis.patch.yml"
if (-not (Test-Path $Patch)) { throw "未找到 $Patch" }
$content = [System.IO.File]::ReadAllText($Patch)
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

if ($content -match '(?m)^\s*- id: dafeiyu-pet\s*$') {
    Write-Host "==> cordis.patch.yml 已包含 dafeiyu-pet 条目，跳过"
} else {
    $insertBlock = @"
- insert:
    - id: dafeiyu-pet
      name: dsh-plugin-dafeiyu-pet
"@
    if ($content -match '(?m)^\[\]\s*$') {
        $content = [System.Text.RegularExpressions.Regex]::Replace(
            $content,
            '(?m)^\[\]\s*$',
            $insertBlock
        )
    } else {
        $content = $content.TrimEnd() + "`r`n" + $insertBlock + "`r`n"
    }
    [System.IO.File]::WriteAllText($Patch, $content, $utf8NoBom)
    Write-Host "==> 已注册 dafeiyu-pet 条目到 cordis.patch.yml"
}

# ---------- 3. 可选：Python 环境 ----------
if ($SetupPet) {
    $PetDir = Join-Path $RepoRoot "pet"
    if (-not (Test-Path (Join-Path $PetDir "桌宠.py"))) { throw "pet/ 目录缺少 桌宠.py（请确认包完整）" }

    $VenvPython = Join-Path $PetDir ".venv\Scripts\python.exe"
    if (-not (Test-Path $VenvPython)) {
        Write-Host "==> 创建虚拟环境: $PetDir\.venv（使用 $Python）"
        & $Python -m venv (Join-Path $PetDir ".venv")
        if ($LASTEXITCODE -ne 0) { throw "venv 创建失败，请确认已安装 Python 3.11+" }
    }

    $Pip = Join-Path $PetDir ".venv\Scripts\pip.exe"
    Write-Host "==> 安装桌宠依赖（PySide6 等，较大，请耐心等待）..."
    if ($PipIndex) {
        & $Pip install --disable-pip-version-check -i $PipIndex -r (Join-Path $PetDir "requirements.txt")
    } else {
        & $Pip install --disable-pip-version-check -r (Join-Path $PetDir "requirements.txt")
    }
    if ($LASTEXITCODE -ne 0) { throw "依赖安装失败" }
    Write-Host "==> 桌宠 Python 环境就绪"
}

Write-Host ""
Write-Host "==============================================="
Write-Host "✅ 安装完成！下一步："
Write-Host "   1. 完全退出 DSH Desktop（托盘退出，不是关标签页）"
Write-Host "   2. 重新打开 DSH Desktop"
Write-Host "   3. Web 鲸鱼娘会自动显示，右键可点播 23 套动作和打开设置"
Write-Host "   4. 设置 → 通用 →「大肥鱼桌面版」可控制 Windows 透明桌宠"
Write-Host "==============================================="
