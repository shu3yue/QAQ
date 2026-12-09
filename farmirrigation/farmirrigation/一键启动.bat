@echo off
chcp 936 >nul
setlocal
cd /d "%~dp0"

echo ================================================
echo   乡镇农田灌溉设备巡检管理系统 - 一键启动
echo ================================================
echo.

rem ================= Step 1: Java =================
echo [1/4] 检查 Java ...
where javaw >nul 2>&1
if errorlevel 1 (
    echo [错误] 未找到 Java，请先安装 JDK 17 或以上版本并加入 PATH。
    pause
    exit /b 1
)
echo   Java 就绪

rem ================= Step 2: JAR =================
echo [2/4] 检查程序包 ...
set "JAR=target\farmirrigation-0.0.1-SNAPSHOT.jar"
if not exist "%JAR%" (
    echo [错误] 未找到 %JAR%
    pause
    exit /b 1
)
echo   程序包：%JAR%

rem ================= Step 3: MySQL =================
echo [3/4] 检查 MySQL ...
set "MYSQL_EXE="
set "MYSQLD_EXE="

where mysql >nul 2>&1 && for /f "delims=" %%i in ('where mysql') do if not defined MYSQL_EXE set "MYSQL_EXE=%%i"
where mysqld >nul 2>&1 && for /f "delims=" %%i in ('where mysqld') do if not defined MYSQLD_EXE set "MYSQLD_EXE=%%i"

for %%P in (
  "C:\Program Files\MySQL\MySQL Server 8.0\bin"
  "C:\Program Files\MySQL\MySQL Server 8.4\bin"
  "C:\Program Files\MySQL\MySQL Server 8.3\bin"
  "C:\Program Files\MySQL\MySQL Server 8.2\bin"
  "C:\Program Files\MySQL\MySQL Server 8.1\bin"
) do (
  if exist "%%~P\mysql.exe" if not defined MYSQL_EXE set "MYSQL_EXE=%%~P\mysql.exe"
  if exist "%%~P\mysqld.exe" if not defined MYSQLD_EXE set "MYSQLD_EXE=%%~P\mysqld.exe"
)
for /d %%D in ("C:\Program Files\MySQL\MySQL Server *") do (
  if exist "%%~D\bin\mysql.exe" if not defined MYSQL_EXE set "MYSQL_EXE=%%~D\bin\mysql.exe"
  if exist "%%~D\bin\mysqld.exe" if not defined MYSQLD_EXE set "MYSQLD_EXE=%%~D\bin\mysqld.exe"
)
rem 本项目目录下 mysql8\mysql-*\bin（安装MySQL80.bat 的默认安装位置，任意版本）
for /d %%D in ("%~dp0mysql8\mysql-*") do (
  if exist "%%~D\bin\mysql.exe" if not defined MYSQL_EXE set "MYSQL_EXE=%%~D\bin\mysql.exe"
  if exist "%%~D\bin\mysqld.exe" if not defined MYSQLD_EXE set "MYSQLD_EXE=%%~D\bin\mysqld.exe"
)

rem 先看 3307 是否已可连接
if defined MYSQL_EXE (
    "%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 -e "SELECT 1" >nul 2>&1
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

rem 没有服务则直接用 mysqld.exe 启动
if defined MYSQLD_EXE (
    echo   正在通过 mysqld 启动 MySQL ...
    start "mysqld" /min "%MYSQLD_EXE%"
    goto wait_mysql
)

echo   [警告] 未找到 MySQL，假设已在 3307 就绪。
echo          若登录提示“无法连接数据库”，请先运行 安装MySQL80.bat。
goto mysql_done

:wait_mysql
set WT=0
:wait_m
timeout /t 2 /nobreak >nul
set /a WT+=1
if %WT% GEQ 30 (
    echo [错误] MySQL 启动超时（3307）。请确认服务已启动、root 密码为 123456。
    pause
    exit /b 1
)
if defined MYSQL_EXE (
    "%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 -e "SELECT 1" >nul 2>&1
    if errorlevel 1 goto wait_m
)
goto mysql_done

:mysql_running
echo   MySQL 就绪（3307）
:mysql_done

rem ================= Step 4: 启动应用 =================
echo [4/4] 启动系统 ...
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 8083 -State Listen -EA SilentlyContinue | %% { Stop-Process -Id $_.OwningProcess -Force }" >nul 2>&1
start "farm-server" /min javaw -jar "%JAR%"

set AT=0
:wait_a
timeout /t 2 /nobreak >nul
set /a AT+=1
if %AT% GEQ 40 (
    echo [错误] 系统启动超时。请确认 8083 端口未被占用，或查看程序日志。
    pause
    exit /b 1
)
powershell -NoProfile -Command "try{Invoke-WebRequest http://localhost:8083/ -UseBasicParsing -TimeoutSec 2|Out-Null;exit 0}catch{exit 1}" >nul 2>&1
if errorlevel 1 goto wait_a

echo.
echo ================================================
echo   启动成功！
echo   访问地址：http://localhost:8083
echo   登录账号：admin / ops / inspector   密码：123456
echo ================================================
echo.
echo   提示：首次启动会自动建表导入数据（需 MySQL 已在 3307 运行）。
echo         若提示“无法连接数据库”，请先运行 安装MySQL80.bat。
echo.
echo   按任意键打开浏览器 ...
pause >nul
start "" http://localhost:8083
exit /b 0
