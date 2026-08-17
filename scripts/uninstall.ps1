<#
.SYNOPSIS
  卸载 dsh-plugin-dafeiyu-pet：移除 junction 与 cordis.patch.yml 条目。

.DESCRIPTION
  幂等。不会删除 pet/ 目录或虚拟环境。
  卸载后请重启 DSH Desktop 使插件停止加载；桌宠进程会在 DSH 退出时被终止。
#>
param(
    [string]$Profile = "desktop",
    [string]$DshHome = ""
)

$ErrorActionPreference = "Stop"

if (-not $DshHome) { $DshHome = Join-Path $env:USERPROFILE ".dsh" }

$Link = Join-Path $DshHome "profiles\node_modules\dsh-plugin-dafeiyu-pet"
if (Test-Path $Link) {
    $item = Get-Item $Link -Force
    if ($item.LinkType -eq "Junction") {
        cmd /c rmdir "`"$Link`""
        Write-Host "==> 已移除 junction: $Link"
    } else {
        Write-Host "==> $Link 不是 junction，跳过"
    }
} else {
    Write-Host "==> junction 不存在，跳过"
}

$Patch = Join-Path $DshHome "profiles\$Profile\cordis.patch.yml"
if (Test-Path $Patch) {
    $content = [System.IO.File]::ReadAllText($Patch)
    if ($content -match '(?m)^\s*- id: dafeiyu-pet\s*$') {
        # 移除包含 dafeiyu-pet 的 insert 块（三行）
        $removed = [System.Text.RegularExpressions.Regex]::Replace(
            $content,
            "(?m)^- insert:\r?\n\s+- id: dafeiyu-pet\r?\n\s+name: dsh-plugin-dafeiyu-pet\r?\n",
            ""
        )
        # 若只剩注释（无列表项），补回空列表 []
        if (-not $removed -match "(?m)^\s*-\s") {
            $removed = $removed.TrimEnd() + "`r`n[]`r`n"
        }
        $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
        [System.IO.File]::WriteAllText($Patch, $removed, $utf8NoBom)
        Write-Host "==> 已从 cordis.patch.yml 移除 dafeiyu-pet 条目"
    } else {
        Write-Host "==> cordis.patch.yml 中没有 dafeiyu-pet 条目，跳过"
    }
} else {
    Write-Host "==> 未找到 $Patch，跳过"
}

Write-Host ""
Write-Host "✅ 卸载完成，请重启 DSH Desktop。"
