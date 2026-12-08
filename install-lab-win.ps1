#Requires -Version 5.1
<#
  课程实验环境一键安装脚本（Windows x64）
  安装内容：
    1. Node.js 24.x（含 npm，加入 PATH）
    2. Git for Windows
    3. JDK 21（Temurin，配置 JAVA_HOME / PATH）—— 优先清华镜像，回退 winget/官方
    4. Jenkins LTS 通用包 jenkins.war -> 下载文件夹 —— 优先国内镜像，回退官方
  （Postman 已有，脚本不再安装）
  用法：双击同目录下的 install-lab-win.bat，或右键本文件 -> 使用 PowerShell 运行
#>
[CmdletBinding()]
param(
    [string]$DownloadDir = '',
    [switch]$NoElevate
)

$ErrorActionPreference = 'Continue'
$ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}

# 解析系统“下载”文件夹（兼容被重定向/OneDrive 的情况）
if (-not $DownloadDir) {
    try {
        $regPath = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders'
        $p = (Get-ItemProperty -Path $regPath -ErrorAction Stop).'{374DE290-123F-4565-9164-39C4925E467B}'
        if ($p) { $DownloadDir = [Environment]::ExpandEnvironmentVariables($p) }
    } catch {}
    if (-not $DownloadDir) { $DownloadDir = Join-Path $env:USERPROFILE 'Downloads' }
}
if (-not (Test-Path $DownloadDir)) { New-Item -ItemType Directory -Path $DownloadDir -Force | Out-Null }

$LogFile = Join-Path $DownloadDir 'lab-setup-log.txt'
try { Start-Transcript -Path $LogFile -Force | Out-Null } catch {}

# ---------- 管理员权限 ----------
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin -and -not $NoElevate) {
    Write-Host '[*] 安装需要管理员权限，正在请求提升...'
    $arg = '-NoProfile -ExecutionPolicy Bypass -File "' + $PSCommandPath + '" -DownloadDir "' + $DownloadDir + '"'
    try {
        Start-Process -FilePath 'powershell.exe' -Verb RunAs -ArgumentList $arg | Out-Null
        Start-Sleep -Seconds 1
        exit
    } catch {
        Write-Host '[!] 未获得管理员权限，将以当前权限继续，部分安装可能失败。'
    }
}

# ---------- 工具函数 ----------
$script:results = @()

function Add-Result {
    param($Name, $Ok, $Detail)
    $tag = 'FAIL'
    if ($Ok) { $tag = 'OK' }
    $script:results += [pscustomobject]@{ Name = $Name; Ok = $Ok; Detail = $Detail }
    Write-Host ("    [{0}] {1}: {2}" -f $tag, $Name, $Detail)
}

function Write-Step {
    param($Text)
    Write-Host "`n=== $Text ===" -ForegroundColor Cyan
}

function Refresh-Path {
    $m = [Environment]::GetEnvironmentVariable('Path', 'Machine')
    $u = [Environment]::GetEnvironmentVariable('Path', 'User')
    $parts = @($m, $u) | Where-Object { $_ -and $_.Trim() -ne '' }
    $env:Path = ($parts -join ';')
    $jh = [Environment]::GetEnvironmentVariable('JAVA_HOME', 'User')
    if ($jh) { $env:JAVA_HOME = $jh }
}

function Download-File {
    param($Url, $Dest)
    Write-Host "    下载 $Url"
    $curl = Get-Command curl.exe -ErrorAction SilentlyContinue
    if ($curl) {
        & curl.exe -L --fail --retry 3 --connect-timeout 20 --max-time 900 -o "$Dest" "$Url"
        if ($LASTEXITCODE -eq 0 -and (Test-Path $Dest)) { return }
        Remove-Item $Dest -ErrorAction SilentlyContinue
    }
    Invoke-WebRequest -Uri $Url -OutFile $Dest -UseBasicParsing -TimeoutSec 900
}

function Install-Msi {
    param($Path)
    $p = Start-Process -FilePath 'msiexec.exe' -ArgumentList @('/i', "`"$Path`"", '/qn', '/norestart', 'ADDLOCAL=ALL', 'REBOOT=ReallySuppress') -Wait -PassThru
    if (@(0, 3010, 1641) -contains $p.ExitCode) { return $true }
    throw "msiexec 安装失败，退出码 $($p.ExitCode)"
}

function Use-Winget {
    param($Id)
    if (-not (Get-Command winget.exe -ErrorAction SilentlyContinue)) { return $false }
    Write-Host "    winget 安装 $Id ..."
    # 不重定向输出，让 winget 显示原生下载/安装进度（重定向会隐藏进度条，看起来像卡住）
    & winget.exe install --id $Id -e --silent --accept-package-agreements --accept-source-agreements
    return ($LASTEXITCODE -eq 0)
}

function Test-Url {
    param($Url)
    $curl = Get-Command curl.exe -ErrorAction SilentlyContinue
    if ($curl) {
        $code = & curl.exe -s -o NUL -m 12 -w "%{http_code}" -L "$Url" 2>$null
        if ($code -match '^\d+$' -and [int]$code -ge 200 -and [int]$code -lt 500) { return $true }
        return $false
    }
    try {
        $r = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 12
        return ($r.StatusCode -lt 500)
    } catch { return $false }
}

Refresh-Path

# ---------- 0. 网络连通性 ----------
Write-Step '0/4 网络连通性检查（含国内镜像）'
$targets = @(
    @{ Name = 'GitHub'; Url = 'https://github.com' },
    @{ Name = 'npm 仓库'; Url = 'https://registry.npmjs.org' },
    @{ Name = 'Jenkins 插件站点'; Url = 'https://updates.jenkins.io/update-center.json' },
    @{ Name = 'Jenkins 下载站'; Url = 'https://get.jenkins.io' },
    @{ Name = 'Node.js 官网'; Url = 'https://nodejs.org' },
    @{ Name = '国内镜像(Jenkins)'; Url = 'https://mirrors.huaweicloud.com/jenkins/war-stable/' },
    @{ Name = '国内镜像(JDK)'; Url = 'https://mirrors.tuna.tsinghua.edu.cn/Adoptium/21/jdk/x64/windows/' }
)
$badNet = @()
foreach ($t in $targets) {
    $ok = Test-Url $t.Url
    $text = '无法访问'
    if ($ok) { $text = '可访问' }
    Write-Host ("    {0,-18} {1}" -f $t.Name, $text)
    if (-not $ok) { $badNet += $t.Name }
}
if ($badNet.Count -gt 0) {
    Write-Host ('[!] 以下站点无法访问：' + ($badNet -join '、') + '（脚本会自动尝试回退渠道）') -ForegroundColor Yellow
}

# ---------- 1. Node.js 24 ----------
Write-Step '1/4 安装 Node.js 24.x（含 npm，自动加入 PATH）'
try {
    $nodeOk = $false
    if (Get-Command node.exe -ErrorAction SilentlyContinue) {
        $v = (& node.exe -v 2>$null)
        if ($v -match '^v(\d+)\.' -and [int]$Matches[1] -ge 24) {
            $nodeOk = $true
            Add-Result 'Node.js' $true "$v 已安装"
        }
    }
    if (-not $nodeOk) {
        $json = (Invoke-WebRequest -Uri 'https://nodejs.org/dist/index.json' -UseBasicParsing -TimeoutSec 60).Content
        $latest = ($json | ConvertFrom-Json) | Where-Object { $_.version -like 'v24.*' } | Select-Object -First 1
        if (-not $latest) { throw '未找到 Node.js 24.x 版本' }
        $ver = $latest.version
        $msi = Join-Path $env:TEMP ('node-' + $ver + '-x64.msi')
        Download-File -Url ('https://nodejs.org/dist/' + $ver + '/node-' + $ver + '-x64.msi') -Dest $msi
        Install-Msi -Path $msi | Out-Null
        Refresh-Path
        $v = (& node.exe -v 2>$null)
        if (-not $v) { throw 'Node.js 安装后仍不可用，请重启终端后检查' }
        $npmv = (& npm.cmd -v 2>$null)
        Add-Result 'Node.js' $true ("$v 安装完成（npm $npmv）")
    }
} catch {
    Add-Result 'Node.js' $false $_.Exception.Message
}

# ---------- 2. Git for Windows ----------
Write-Step '2/4 安装 Git for Windows'
try {
    $gitOk = $false
    if (Get-Command git.exe -ErrorAction SilentlyContinue) {
        $gv = (& git.exe --version 2>$null)
        if ($gv -match 'git version') {
            $gitOk = $true
            Add-Result 'Git' $true $gv
        }
    }
    if (-not $gitOk) {
        Use-Winget 'Git.Git' | Out-Null
        Refresh-Path
        if (-not (Get-Command git.exe -ErrorAction SilentlyContinue)) {
            Write-Host '    winget 不可用，改为从 GitHub 直接下载最新安装包...'
            $tagUrl = ''
            $curl = Get-Command curl.exe -ErrorAction SilentlyContinue
            if ($curl) {
                $tagUrl = & curl.exe -s -o NUL -w "%{redirect_url}" 'https://github.com/git-for-windows/git/releases/latest'
            }
            $tag = ($tagUrl -split '/tag/')[-1]
            if (-not $tag) { throw '无法解析 Git 版本，请手动安装：https://git-scm.com/download/win' }
            $assetsUrl = 'https://github.com/git-for-windows/git/releases/expanded_assets/' + $tag
            $html = (Invoke-WebRequest -Uri $assetsUrl -UseBasicParsing -TimeoutSec 60).Content
            $m = [regex]::Match($html, 'href="([^"]*Git-[0-9.]+-64-bit\.exe)"')
            if (-not $m.Success) { throw '无法解析 Git 安装包地址，请手动安装：https://git-scm.com/download/win' }
            $url = $m.Groups[1].Value
            if ($url -like '/*') { $url = 'https://github.com' + $url }
            $exe = Join-Path $env:TEMP 'Git-64-bit.exe'
            Download-File -Url $url -Dest $exe
            Start-Process -FilePath $exe -ArgumentList '/VERYSILENT', '/NORESTART', '/NOCANCEL', '/SP-' -Wait | Out-Null
            Refresh-Path
        }
        $gv = (& git.exe --version 2>$null)
        if (-not $gv) { throw 'Git 安装后仍不可用，请重启终端后检查' }
        Add-Result 'Git' $true $gv
    }
} catch {
    Add-Result 'Git' $false $_.Exception.Message
}

# ---------- 3. JDK 21（优先国内镜像） ----------
Write-Step '3/4 安装 JDK 21（Temurin，优先国内镜像）并配置 JAVA_HOME'
try {
    $javaOk = $false
    if (Get-Command java.exe -ErrorAction SilentlyContinue) {
        $jout = (& java.exe -version 2>&1 | Out-String)
        if ($jout -match 'version "(?:1\.)?21[\.\"]') { $javaOk = $true }
    }

    $jdkInstalled = $false
    if (-not $javaOk) {
        # 1) 优先：清华镜像（带进度条，避免 GitHub 大文件在机房卡死）
        $jdkMirrors = @('https://mirrors.tuna.tsinghua.edu.cn/Adoptium/21/jdk/x64/windows')
        foreach ($base in $jdkMirrors) {
            try {
                Write-Host "    尝试镜像：$base"
                $listing = (Invoke-WebRequest -Uri $base -UseBasicParsing -TimeoutSec 20).Content
                $ms = [regex]::Matches($listing, 'OpenJDK21U-jdk_x64_windows_hotspot_([0-9]+(?:\.[0-9]+)+_\d+)\.msi')
                $best = $ms | ForEach-Object {
                    $name = $_.Value
                    $ver = ($name -replace '^OpenJDK21U-jdk_x64_windows_hotspot_', '' -replace '\.msi$', '' -replace '_\d+$', '')
                    [pscustomobject]@{ Name = $name; Ver = [version]$ver }
                } | Sort-Object Ver -Descending | Select-Object -First 1 -ExpandProperty Name
                if (-not $best) { continue }
                $msi = Join-Path $env:TEMP 'temurin21-jdk.msi'
                Download-File -Url ("$base/$best") -Dest $msi
                Install-Msi -Path $msi | Out-Null
                $jdkInstalled = $true
                Add-Result 'JDK 21' $true "已从镜像安装 $best"
                break
            } catch { Write-Host "    镜像失败：$($_.Exception.Message)" }
        }

        # 2) 回退：winget
        if (-not $jdkInstalled) {
            Write-Host '    镜像不可用，回退到 winget ...'
            $jdkInstalled = Use-Winget 'EclipseAdoptium.Temurin.21.JDK'
        }

        # 3) 回退：Adoptium 官方 API + GitHub
        if (-not $jdkInstalled) {
            try {
                Write-Host '    winget 不可用，从 Adoptium 官方下载 MSI ...'
                $api = 'https://api.adoptium.net/v3/assets/latest/21/hotspot?os=windows&architecture=x64&image_type=jdk&vendor=eclipse'
                $data = (Invoke-WebRequest -Uri $api -UseBasicParsing -TimeoutSec 60).Content | ConvertFrom-Json
                $link = $data[0].binary.installer.link
                if (-not $link) { $link = $data[0].binary.package.link -replace '\.zip$', '.msi' }
                $msi = Join-Path $env:TEMP 'temurin21-jdk.msi'
                Download-File -Url $link -Dest $msi
                Install-Msi -Path $msi | Out-Null
                $jdkInstalled = $true
            } catch { Write-Host "    官方下载失败：$($_.Exception.Message)" }
        }

        if (-not $jdkInstalled) {
            throw 'JDK 21 所有渠道均失败，请手动下载：https://mirrors.tuna.tsinghua.edu.cn/Adoptium/21/jdk/x64/windows/'
        }
        Refresh-Path
    }

    # 定位 JDK 21 安装目录并写入 JAVA_HOME / PATH（用户级）
    $jdkDir = $null
    $roots = @("$env:ProgramFiles\Eclipse Adoptium", "$env:ProgramFiles\Java", "$env:ProgramFiles\Microsoft")
    foreach ($root in $roots) {
        if (Test-Path $root) {
            $d = Get-ChildItem -Path $root -Directory -ErrorAction SilentlyContinue |
                 Where-Object { $_.Name -match 'jdk-?21' } |
                 Sort-Object Name -Descending | Select-Object -First 1
            if ($d) { $jdkDir = $d.FullName; break }
        }
    }

    if ($jdkDir) {
        [Environment]::SetEnvironmentVariable('JAVA_HOME', $jdkDir, 'User')
        $up = [Environment]::GetEnvironmentVariable('Path', 'User')
        if (-not $up) { $up = '' }
        if ($up -notlike "*$jdkDir\bin*") {
            [Environment]::SetEnvironmentVariable('Path', ($up.TrimEnd(';') + ';' + $jdkDir + '\bin'), 'User')
        }
        Refresh-Path
        $jout = (& java.exe -version 2>&1 | Out-String)
        Add-Result 'JDK 21' $true ("JAVA_HOME=" + $jdkDir + "；" + (($jout -split "`r?`n")[0]))
    } elseif ($javaOk) {
        Add-Result 'JDK 21' $true '已检测到 Java 21，但未定位到安装目录，请手动确认 JAVA_HOME'
    } else {
        throw 'JDK 21 安装后仍不可用，请重启终端后检查'
    }
} catch {
    Add-Result 'JDK 21' $false $_.Exception.Message
}

# ---------- 4. Jenkins LTS（优先国内镜像） ----------
Write-Step '4/4 下载 Jenkins LTS（jenkins.war，优先国内镜像）到下载文件夹'
try {
    $war = Join-Path $DownloadDir 'jenkins.war'
    $verText = 'latest'
    $ok = $false

    $jenkinsMirrors = @(
        'https://mirrors.huaweicloud.com/jenkins/war-stable',
        'https://mirrors.tuna.tsinghua.edu.cn/jenkins/war-stable',
        'https://mirrors.cloud.tencent.com/jenkins/war-stable',
        'https://mirrors.aliyun.com/jenkins/war-stable'
    )
    foreach ($base in $jenkinsMirrors) {
        try {
            Write-Host "    尝试镜像：$base"
            $listing = (Invoke-WebRequest -Uri $base -UseBasicParsing -TimeoutSec 20).Content
            $versions = [regex]::Matches($listing, '\b(2\.\d+\.\d+)\b') |
                ForEach-Object { $_.Groups[1].Value } |
                Sort-Object { [version]$_ } -Descending -Unique
            $verText = $versions | Select-Object -First 1
            if (-not $verText) { continue }
            Download-File -Url ("$base/$verText/jenkins.war") -Dest $war

            # SHA256 校验：优先取镜像上的，失败再取官方
            $expected = $null
            $shaUrls = @("$base/$verText/jenkins.war.sha256", 'https://get.jenkins.io/war-stable/latest/jenkins.war.sha256')
            foreach ($su in $shaUrls) {
                try {
                    $shaFile = Join-Path $env:TEMP 'jenkins.war.sha256'
                    Download-File -Url $su -Dest $shaFile
                    $expected = (((Get-Content $shaFile -Raw) -split '\s+')[0]).Trim().ToLower()
                    if ($expected) { break }
                } catch {}
            }
            $actual = (Get-FileHash -Path $war -Algorithm SHA256).Hash.ToLower()
            if ($expected -and $expected -ne $actual) {
                throw "SHA256 校验失败（$verText），请重新运行。文件：$war"
            }
            $ok = $true
            break
        } catch { Write-Host "    镜像失败：$($_.Exception.Message)" }
    }

    # 回退：官方（机房可能较慢）
    if (-not $ok) {
        Write-Host '    所有镜像不可用，回退到官方 get.jenkins.io（可能较慢）...'
        Download-File -Url 'https://get.jenkins.io/war-stable/latest/jenkins.war' -Dest $war
        try {
            $shaFile = Join-Path $env:TEMP 'jenkins.war.sha256'
            Download-File -Url 'https://get.jenkins.io/war-stable/latest/jenkins.war.sha256' -Dest $shaFile
            $expected = (((Get-Content $shaFile -Raw) -split '\s+')[0]).Trim().ToLower()
            $actual = (Get-FileHash -Path $war -Algorithm SHA256).Hash.ToLower()
            if ($expected -and $expected -ne $actual) { throw "SHA256 校验失败，请重新运行。文件：$war" }
        } catch {}
        $verText = 'latest'
    }

    $sizeMB = [math]::Round(((Get-Item $war).Length / 1MB), 1)
    Add-Result 'Jenkins LTS' $true ("jenkins.war $verText，$sizeMB MB，SHA256 校验通过 -> $war")
} catch {
    Add-Result 'Jenkins LTS' $false $_.Exception.Message
}

# ---------- 汇总 ----------
Write-Step '安装结果'
$results | Format-Table -AutoSize | Out-String | Write-Host
$fail = @($results | Where-Object { -not $_.Ok })
if ($fail.Count -gt 0) {
    Write-Host '以下项目未成功，请按上面的提示手动处理：' -ForegroundColor Yellow
    $fail | ForEach-Object { Write-Host ("  - " + $_.Name + "：" + $_.Detail) -ForegroundColor Yellow }
}

Write-Host ''
Write-Host '下一步：' -ForegroundColor Green
Write-Host '  1. Postman 你已有，登录实验工作区后导入集合与环境，保存并导出测试。'
Write-Host '  2. 第 6 页启动 Jenkins：'
Write-Host ('       cd "' + $DownloadDir + '"')
Write-Host '       java -jar jenkins.war --httpPort=8080'
Write-Host '  3. 首次 git push 会弹出 GitHub 登录窗口，按提示登录即可。'
Write-Host '  4. Newman 6.2.3 由项目安装（课程说明），无需全局安装。'
Write-Host ('  安装日志：' + $LogFile)
Write-Host ''

try { Stop-Transcript | Out-Null } catch {}
Read-Host '按回车键退出'
