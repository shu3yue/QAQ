@echo off
chcp 936 >nul
setlocal
cd /d "%~dp0"

rem ============================================================
rem  一键安装 MySQL 8.0（端口 3307 / root 123456）并初始化数据库
rem  请右键本文件 -> 以管理员身份运行
rem ============================================================

rem 自动请求管理员权限（注册 Windows 服务 MySQL80 需要）
net session >nul 2>&1
if errorlevel 1 (
    echo 正在请求管理员权限，请在弹窗中点击“是”...
    powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
    exit /b
)

echo ================================================
echo   正在安装 MySQL 8.0（端口 3307 / root 123456）
echo ================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0安装MySQL80.ps1"
if errorlevel 1 (
    echo.
    echo [安装失败] 请查看上方错误信息后重试。
    pause
    exit /b 1
)

echo.
echo 正在初始化项目数据库 farm_irrigation ...

rem ---------- 定位 mysql.exe ----------
set "MYSQL_EXE="
for /d %%D in ("%~dp0mysql8\mysql-*") do if not defined MYSQL_EXE if exist "%%~D\bin\mysql.exe" set "MYSQL_EXE=%%~D\bin\mysql.exe"
if not defined MYSQL_EXE for %%P in ("C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" "C:\Program Files\MySQL\MySQL Server 8.3\bin\mysql.exe") do if not defined MYSQL_EXE if exist "%%~P" set "MYSQL_EXE=%%~P"
if not defined MYSQL_EXE for /f "delims=" %%i in ('where mysql 2^>nul') do if not defined MYSQL_EXE set "MYSQL_EXE=%%i"

if not defined MYSQL_EXE (
    echo [错误] 未找到 mysql.exe，请先成功安装 MySQL 8.0。
    pause
    exit /b 1
)
echo 使用 mysql.exe：%MYSQL_EXE%

if not exist "src\main\resources\schema.sql" (
    echo [错误] 未找到 src\main\resources\schema.sql，请确认在项目根目录运行本脚本。
    pause
    exit /b 1
)
if not exist "src\main\resources\data.sql" (
    echo [错误] 未找到 src\main\resources\data.sql。
    pause
    exit /b 1
)

"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 -e "CREATE DATABASE IF NOT EXISTS farm_irrigation DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
if errorlevel 1 (
    echo [失败] 无法连接 MySQL（127.0.0.1:3307，root/123456）。
    echo        请确认 MySQL80 服务已启动。
    pause
    exit /b 1
)

echo   正在建表 schema.sql ...
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 farm_irrigation < "src\main\resources\schema.sql"
if errorlevel 1 (
    echo [失败] 建表失败
    pause
    exit /b 1
)

echo   正在导入初始数据 data.sql ...
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 farm_irrigation < "src\main\resources\data.sql"
if errorlevel 1 (
    echo [失败] 数据导入失败
    pause
    exit /b 1
)

echo.
echo ================================================
echo   全部完成！现在可以双击 一键启动.bat 启动系统
echo   登录账号：admin / ops / inspector   密码：123456
echo ================================================
pause
exit /b 0
