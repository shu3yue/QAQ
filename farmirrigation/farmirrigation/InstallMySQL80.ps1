# 一键安装 MySQL 8.0 到当前项目目录下的 mysql8\ 子目录
# 端口 3307，root 密码 123456（与 application.properties 保持一致）
# 用法：右键 安装MySQL80.bat -> 以管理员身份运行（注册 Windows 服务需要管理员权限）
$ErrorActionPreference = 'Stop'

$proj      = Split-Path -Parent $MyInvocation.MyCommand.Path
$mysqlRoot = Join-Path $proj 'mysql8'
$ver       = '8.0.44'
$zipName   = "mysql-$ver-winx64.zip"
$zipUrl    = "https://dev.mysql.com/get/Downloads/MySQL-8.0/$zipName"
$zipPath   = Join-Path $mysqlRoot $zipName
$mysqlHome = Join-Path $mysqlRoot "mysql-$ver-winx64"
$mysqlExe  = Join-Path $mysqlHome 'bin\mysql.exe'
$mysqldExe = Join-Path $mysqlHome 'bin\mysqld.exe'
$iniPath   = Join-Path $mysqlHome 'my.ini'
$dataDir   = Join-Path $mysqlHome 'data'
$port      = 3307
$rootPwd   = '123456'

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  安装 MySQL $ver（端口 $port，root/$rootPwd）" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

function Test-MySqlUp {
    param([string]$Exe)
    if (-not $Exe -or -not (Test-Path $Exe)) { return $false }
    & $Exe --host=127.0.0.1 --port=$port --user=root --password=$rootPwd -e "SELECT 1" 2>$null | Out-Null
    return ($LASTEXITCODE -eq 0)
}

# 0) 若 3307 已有可用 MySQL，直接跳过安装
$candidates = @()
if (Test-Path $mysqlExe) { $candidates += $mysqlExe }
$cmd = Get-Command mysql.exe -ErrorAction SilentlyContinue
if ($cmd) { $candidates += $cmd.Source }
foreach ($c in $candidates) {
    if (Test-MySqlUp $c) {
        Write-Host "检测到 MySQL 已在 127.0.0.1:$port 正常运行，跳过安装。" -ForegroundColor Green
        exit 0
    }
}

# 1) 下载
if (-not (Test-Path $mysqlRoot)) { New-Item -ItemType Directory -Path $mysqlRoot | Out-Null }
$needDl = $true
if ((Test-Path $zipPath) -and ((Get-Item $zipPath).Length -gt 100MB)) { $needDl = $false }
if ($needDl) {
    Write-Host "[1/5] 下载 MySQL $ver ZIP（约 250MB，请耐心等待）..." -ForegroundColor Yellow
    try {
        Invoke-WebRequest -Uri $zipUrl -OutFile $zipPath -UserAgent 'Mozilla/5.0' -UseBasicParsing
    } catch {
        Write-Host "下载失败：$($_.Exception.Message)" -ForegroundColor Red
        Write-Host "可手动下载：$zipUrl" -ForegroundColor Yellow
        Write-Host "下载后命名为 $zipName 放入 $mysqlRoot 再重新运行本脚本。" -ForegroundColor Yellow
        exit 1
    }
}
if (-not (Test-Path $zipPath)) { Write-Host "下载产物不存在：$zipPath" -ForegroundColor Red; exit 1 }
Write-Host ("      下载完成：{0:N1} MB" -f ((Get-Item $zipPath).Length / 1MB)) -ForegroundColor Green

# 2) 解压
if (-not (Test-Path $mysqldExe)) {
    Write-Host "[2/5] 解压中（约 1-2 分钟）..." -ForegroundColor Yellow
    Expand-Archive -Path $zipPath -DestinationPath $mysqlRoot -Force
}
if (-not (Test-Path $mysqldExe)) { Write-Host "解压失败，未找到 bin\mysqld.exe" -ForegroundColor Red; exit 1 }
Write-Host "      解压完成：$mysqlHome" -ForegroundColor Green

# 3) 生成 my.ini
Write-Host "[3/5] 生成配置文件 my.ini ..." -ForegroundColor Yellow
$ini = @"
[mysqld]
basedir=$mysqlHome
datadir=$dataDir
port=$port
character-set-server=utf8mb4
collation-server=utf8mb4_general_ci
default-authentication-plugin=mysql_native_password
max_connections=200

[client]
default-character-set=utf8mb4
port=$port
"@
Set-Content -Path $iniPath -Value $ini -Encoding ASCII

# 4) 初始化数据目录（首次 root 为空密码）
if (-not (Test-Path (Join-Path $dataDir 'mysql'))) {
    Write-Host "[4/5] 初始化数据目录（首次较慢，请耐心等待）..." -ForegroundColor Yellow
    & $mysqldExe --defaults-file="$iniPath" --initialize-insecure --console
    if ($LASTEXITCODE -ne 0) { Write-Host "数据目录初始化失败（退出码 $LASTEXITCODE）" -ForegroundColor Red; exit 1 }
}
Write-Host "      数据目录就绪：$dataDir" -ForegroundColor Green

# 5) 注册并启动 Windows 服务 MySQL80
Write-Host "[5/5] 注册并启动 Windows 服务 MySQL80 ..." -ForegroundColor Yellow
$svc = Get-Service -Name 'MySQL80' -ErrorAction SilentlyContinue
$binPath = "`"$mysqldExe`" --defaults-file=`"$iniPath`""
if (-not $svc) {
    & $mysqldExe --install MySQL80 --defaults-file="$iniPath" | Out-Null
} else {
    # 服务已存在则把启动命令改指向本项目目录
    & sc.exe config MySQL80 binPath= $binPath | Out-Null
}
try {
    Start-Service -Name 'MySQL80' -ErrorAction Stop
    Set-Service -Name 'MySQL80' -StartupType Automatic
} catch {
    Write-Host "启动服务失败：$($_.Exception.Message)" -ForegroundColor Red
    Write-Host "请确认已用管理员身份运行，且 3307 端口未被占用。" -ForegroundColor Yellow
    exit 1
}

# 等待 3307 可连接
$up = $false
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 1
    & $mysqlExe --host=127.0.0.1 --port=$port --user=root --password= -e "SELECT 1" 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) { $up = $true; break }
}
if (-not $up) {
    Write-Host "服务已启动但 3307 暂时无法连接，请稍后重试或检查端口占用。" -ForegroundColor Yellow
    exit 1
}

# 设置 root 密码并放开 root@127.0.0.1（若已设置过则跳过）
Write-Host "设置 root 密码并开放本地登录 ..." -ForegroundColor Yellow
if (-not (Test-MySqlUp $mysqlExe)) {
    & $mysqlExe --host=127.0.0.1 --port=$port --user=root --password= -e "ALTER USER 'root'@'localhost' IDENTIFIED BY '$rootPwd'; CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY '$rootPwd'; GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION; FLUSH PRIVILEGES;"
    if ($LASTEXITCODE -ne 0) { Write-Host "设置 root 密码失败" -ForegroundColor Red; exit 1 }
}

if (Test-MySqlUp $mysqlExe) {
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Green
    Write-Host "  MySQL $ver 安装成功！" -ForegroundColor Green
    Write-Host "  地址：127.0.0.1:$port   账号：root   密码：$rootPwd" -ForegroundColor Green
    Write-Host "  服务：MySQL80（开机自启）" -ForegroundColor Green
    Write-Host "================================================" -ForegroundColor Green
} else {
    Write-Host "安装完成，但连接验证失败，请检查端口/防火墙。" -ForegroundColor Yellow
    exit 1
}
exit 0
