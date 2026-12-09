@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ================================================
echo   Farm Irrigation System - One-Click Start
echo ================================================
echo.

rem Step 1: Java
echo [1/4] Checking Java...
where javaw >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Java not found. Install JDK 17+
    pause
    exit /b 1
)
echo   Java OK

rem Step 2: JAR
echo [2/4] Checking JAR...
set "JAR=target\farmirrigation-0.0.1-SNAPSHOT.jar"
if not exist "%JAR%" (
    echo [ERROR] JAR not found: %JAR%
    pause
    exit /b 1
)
echo   JAR: %JAR%

rem Step 3: MySQL
echo [3/4] Checking MySQL...
set "MYSQL_EXE="
set "MYSQLD_EXE="

rem 探测 mysql.exe 与 mysqld.exe（PATH + 常见目录 + 默认安装目录）
where mysql >nul 2>&1 && for /f "delims=" %%i in ('where mysql') do if not defined MYSQL_EXE set "MYSQL_EXE=%%i"
where mysqld >nul 2>&1 && for /f "delims=" %%i in ('where mysqld') do if not defined MYSQLD_EXE set "MYSQLD_EXE=%%i"
for %%P in (
  "C:\Program Files\MySQL\MySQL Server 8.0\bin"
  "C:\Program Files\MySQL\MySQL Server 8.4\bin"
  "C:\Program Files\MySQL\MySQL Server 8.3\bin"
  "C:\Program Files\MySQL\MySQL Server 8.2\bin"
  "C:\Program Files\MySQL\MySQL Server 8.1\bin"
  "C:\Users\Administrator\mysql8\mysql-8.0.28-winx64\bin"
  "C:\mysql8\mysql-8.0.28-winx64\bin"
  "%~dp0mysql8\mysql-8.0.28-winx64\bin"
) do (
  if exist %%~P\mysql.exe if not defined MYSQL_EXE set "MYSQL_EXE=%%~P\mysql.exe"
  if exist %%~P\mysqld.exe if not defined MYSQLD_EXE set "MYSQLD_EXE=%%~P\mysqld.exe"
)
for /d %%D in ("C:\Program Files\MySQL\MySQL Server *") do (
  if exist "%%~D\bin\mysql.exe" if not defined MYSQL_EXE set "MYSQL_EXE=%%~D\bin\mysql.exe"
  if exist "%%~D\bin\mysqld.exe" if not defined MYSQLD_EXE set "MYSQLD_EXE=%%~D\bin\mysqld.exe"
)

rem 先看 MySQL 是否已经在 3307 可连接
if defined MYSQL_EXE (
    "%MYSQL_EXE%" -uroot -p123456 -h127.0.0.1 -P3307 -e "SELECT 1" >nul 2>&1
    if not errorlevel 1 goto mysql_running
)

rem 尝试启动 Windows 服务（MySQL80 / MySQL）
sc query MySQL80 >nul 2>&1 && (
    net start MySQL80 >nul 2>&1
    goto wait_mysql
)
sc query MySQL >nul 2>&1 && (
    net start MySQL >nul 2>&1
    goto wait_mysql
)

rem 没有服务则用 mysqld.exe 启动
if defined MYSQLD_EXE (
    echo   Starting MySQL via mysqld...
    start "mysqld" /min "%MYSQLD_EXE%"
    goto wait_mysql
)

echo   [WARN] 未找到 MySQL，假设已在 3307 就绪。若登录提示“无法连接数据库”，请先安装并启动 MySQL 8.0。
goto mysql_done

:wait_mysql
set WT=0
:wait_m
timeout /t 2 /nobreak >nul
set /a WT+=1
if %WT% GEQ 30 (
    echo [ERROR] MySQL 启动超时（3307）。请确认 root 密码为 123456、端口为 3307。
    pause
    exit /b 1
)
if defined MYSQL_EXE (
    "%MYSQL_EXE%" -uroot -p123456 -h127.0.0.1 -P3307 -e "SELECT 1" >nul 2>&1
    if errorlevel 1 goto wait_m
)
goto mysql_done

:mysql_running
echo   MySQL OK (3307)
:mysql_done

rem Step 4: Start App
echo [4/4] Starting system...
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 8083 -State Listen -EA SilentlyContinue | %% { Stop-Process -Id $_.OwningProcess -Force }" >nul 2>&1
start "farm-server" /min javaw -jar "%JAR%"

set AT=0
:wait_a
timeout /t 2 /nobreak >nul
set /a AT+=1
if %AT% GEQ 40 (
    echo [ERROR] App startup timeout. 请查看 target 目录下日志或确认 8083 端口未被占用。
    pause
    exit /b 1
)
powershell -NoProfile -Command "try{Invoke-WebRequest http://localhost:8083/ -UseBasicParsing -TimeoutSec 2|Out-Null;exit 0}catch{exit 1}" >nul 2>&1
if errorlevel 1 goto wait_a

echo.
echo ================================================
echo   STARTED SUCCESSFULLY!
echo ================================================
echo   URL : http://localhost:8083
echo   User: admin / ops / inspector   Pass: 123456
echo.
echo   首次启动会自动建表导入数据（需 MySQL 已在 3307 运行）。
echo   若提示“无法连接数据库”，请先运行 初始化数据库.bat 或检查 MySQL 配置。
echo.
echo   Press any key to open browser...
pause >nul
start "" http://localhost:8083
