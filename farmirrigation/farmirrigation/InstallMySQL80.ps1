# MySQL 8.0 portable installer (port 3307, root/123456)
# Downloads from a China-fast mirror first, official site as fallback.
# Also reuses any MySQL already extracted under .\mysql8\mysql-*  (no re-download).
$ErrorActionPreference = 'Continue'
# Disable the progress bar: it makes Invoke-WebRequest extremely slow on Windows PowerShell 5.1
$ProgressPreference = 'SilentlyContinue'

$proj       = Split-Path -Parent $MyInvocation.MyCommand.Path
$mysqlRoot  = Join-Path $proj 'mysql8'
$port       = 3307
$rootPwd    = '123456'
$defaultVer = '8.0.28'

# China mirror first (Huawei Cloud), official as fallback
$downloadUrls = @(
    "https://mirrors.huaweicloud.com/mysql/Downloads/MySQL-8.0/mysql-$defaultVer-winx64.zip",
    "https://dev.mysql.com/get/Downloads/MySQL-8.0/mysql-$defaultVer-winx64.zip"
)

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  MySQL 8.0 Portable Installer  [v3-fast-mirror]" -ForegroundColor Cyan
Write-Host "  Port: $port   User: root   Password: $rootPwd" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

function Test-MySqlUp {
    param([string]$Exe)
    if (-not $Exe -or -not (Test-Path $Exe)) { return $false }
    & $Exe --host=127.0.0.1 --port=$port --user=root --password=$rootPwd -e "SELECT 1" 2>$null | Out-Null
    return ($LASTEXITCODE -eq 0)
}

function Find-MySqlHome {
    if (-not (Test-Path $mysqlRoot)) { return $null }
    $d = Get-ChildItem $mysqlRoot -Directory -Filter 'mysql-*' -ErrorAction SilentlyContinue |
         Where-Object { Test-Path (Join-Path $_.FullName 'bin\mysqld.exe') } | Select-Object -First 1
    if ($d) { return $d.FullName }
    return $null
}

# 0) already running?
$found = Find-MySqlHome
if ($found) {
    $cand = Join-Path $found 'bin\mysql.exe'
    if (Test-MySqlUp $cand) {
        Write-Host "MySQL already running on 127.0.0.1:$port. Skip install." -ForegroundColor Green
        exit 0
    }
}

# 1) locate / download / extract
if (-not (Test-Path $mysqlRoot)) { New-Item -ItemType Directory -Path $mysqlRoot | Out-Null }

$mysqlHome = Find-MySqlHome
if ($mysqlHome) {
    Write-Host "Found existing MySQL: $mysqlHome" -ForegroundColor Green
} else {
    $zip = Get-ChildItem $mysqlRoot -File -Filter 'mysql-*-winx64.zip' -ErrorAction SilentlyContinue |
           Where-Object { $_.Length -gt 100MB } | Select-Object -First 1
    if (-not $zip) {
        $zipPath = Join-Path $mysqlRoot "mysql-$defaultVer-winx64.zip"
        $ok = $false
        foreach ($u in $downloadUrls) {
            try {
                Write-Host "[1/5] Downloading:" -ForegroundColor Yellow
                Write-Host "      $u" -ForegroundColor Yellow
                Invoke-WebRequest -Uri $u -OutFile $zipPath -UserAgent 'Mozilla/5.0' -UseBasicParsing -ErrorAction Stop
                if ((Test-Path $zipPath) -and ((Get-Item $zipPath).Length -gt 100MB)) { $ok = $true; break }
            } catch {
                Write-Host "      failed: $($_.Exception.Message)" -ForegroundColor DarkYellow
            }
        }
        if (-not $ok) {
            Write-Host "Download failed." -ForegroundColor Red
            Write-Host "Manually download mysql-$defaultVer-winx64.zip from:" -ForegroundColor Yellow
            Write-Host "  https://mirrors.huaweicloud.com/mysql/Downloads/MySQL-8.0/" -ForegroundColor Yellow
            Write-Host "and put the zip into: $mysqlRoot" -ForegroundColor Yellow
            Write-Host "Then run this installer again." -ForegroundColor Yellow
            exit 1
        }
        $zip = Get-Item $zipPath
    }
    Write-Host ("[2/5] Extracting {0} ..." -f $zip.Name) -ForegroundColor Yellow
    Expand-Archive -Path $zip.FullName -DestinationPath $mysqlRoot -Force
    $mysqlHome = Find-MySqlHome
    if (-not $mysqlHome) { Write-Host "Extract failed: bin\mysqld.exe not found." -ForegroundColor Red; exit 1 }
}

$mysqlExe  = Join-Path $mysqlHome 'bin\mysql.exe'
$mysqldExe = Join-Path $mysqlHome 'bin\mysqld.exe'
$iniPath   = Join-Path $mysqlHome 'my.ini'
$dataDir   = Join-Path $mysqlHome 'data'

# 3) my.ini
Write-Host "[3/5] Writing my.ini ..." -ForegroundColor Yellow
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

# 4) initialize data directory
if (-not (Test-Path (Join-Path $dataDir 'mysql'))) {
    Write-Host "[4/5] Initializing data directory (first run, please wait) ..." -ForegroundColor Yellow
    & $mysqldExe --defaults-file="$iniPath" --initialize-insecure --console
    if ($LASTEXITCODE -ne 0) { Write-Host "Initialize failed." -ForegroundColor Red; exit 1 }
}

# 5) register and start Windows service
Write-Host "[5/5] Registering and starting service MySQL80 ..." -ForegroundColor Yellow
$svc = Get-Service -Name 'MySQL80' -ErrorAction SilentlyContinue
$binPath = "`"$mysqldExe`" --defaults-file=`"$iniPath`""
if (-not $svc) {
    & $mysqldExe --install MySQL80 --defaults-file="$iniPath" | Out-Null
} else {
    & sc.exe config MySQL80 binPath= $binPath | Out-Null
}
try {
    Start-Service -Name 'MySQL80' -ErrorAction Stop
    Set-Service -Name 'MySQL80' -StartupType Automatic -ErrorAction Stop
} catch {
    Write-Host "Start service failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Please run as Administrator and make sure port 3307 is free." -ForegroundColor Yellow
    exit 1
}

$up = $false
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 1
    & $mysqlExe --host=127.0.0.1 --port=$port --user=root --password= -e "SELECT 1" 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) { $up = $true; break }
}
if (-not $up) { Write-Host "Service started but 3307 not reachable." -ForegroundColor Yellow; exit 1 }

if (-not (Test-MySqlUp $mysqlExe)) {
    Write-Host "Setting root password ..." -ForegroundColor Yellow
    & $mysqlExe --host=127.0.0.1 --port=$port --user=root --password= -e "ALTER USER 'root'@'localhost' IDENTIFIED BY '$rootPwd'; CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY '$rootPwd'; GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION; FLUSH PRIVILEGES;"
    if ($LASTEXITCODE -ne 0) { Write-Host "Set password failed." -ForegroundColor Red; exit 1 }
}

if (Test-MySqlUp $mysqlExe) {
    Write-Host ""
    Write-Host "MySQL installed successfully!" -ForegroundColor Green
    Write-Host "  Path   : $mysqlHome" -ForegroundColor Green
    Write-Host "  Address: 127.0.0.1:$port   root / $rootPwd" -ForegroundColor Green
    Write-Host "  Service: MySQL80 (auto start)" -ForegroundColor Green
} else {
    Write-Host "Installed, but connection check failed." -ForegroundColor Yellow
    exit 1
}
exit 0
