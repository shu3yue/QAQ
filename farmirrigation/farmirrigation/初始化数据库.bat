@echo off
chcp 936 >nul
setlocal
cd /d "%~dp0"
title 初始化数据库（MySQL 8 - 3307）

echo ================================================
echo   初始化数据库 farm_irrigation（仅需首次运行一次）
echo ================================================
echo.

rem ---------- 定位 mysql.exe ----------
set "MYSQL_EXE="
for /d %%D in ("%~dp0mysql8\mysql-*") do if not defined MYSQL_EXE if exist "%%~D\bin\mysql.exe" set "MYSQL_EXE=%%~D\bin\mysql.exe"
if not defined MYSQL_EXE for %%P in ("C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" "C:\Program Files\MySQL\MySQL Server 8.3\bin\mysql.exe") do if not defined MYSQL_EXE if exist "%%~P" set "MYSQL_EXE=%%~P"
if not defined MYSQL_EXE for /f "delims=" %%i in ('where mysql 2^>nul') do if not defined MYSQL_EXE set "MYSQL_EXE=%%i"

if not defined MYSQL_EXE (
    echo [错误] 未检测到 mysql.exe。
    echo        请先运行 安装MySQL80.bat（或安装 MySQL 8.0 并加入 PATH）。
    pause
    exit /b 1
)
echo MySQL 路径：%MYSQL_EXE%

if not exist "src\main\resources\schema.sql" (
    echo [错误] 未找到 src\main\resources\schema.sql
    pause
    exit /b 1
)
if not exist "src\main\resources\data.sql" (
    echo [错误] 未找到 src\main\resources\data.sql
    pause
    exit /b 1
)

rem ---------- 检查 3307 是否可连接 ----------
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 -e "SELECT 1" >nul 2>&1
if errorlevel 1 (
    echo.
    echo [错误] 无法连接 127.0.0.1:3307（root / 123456）。
    echo        请确认 MySQL80 服务已启动；未安装请先运行 安装MySQL80.bat。
    echo.
    pause
    exit /b 1
)

echo.
echo 正在创建数据库 farm_irrigation ...
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 -e "CREATE DATABASE IF NOT EXISTS farm_irrigation DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
if errorlevel 1 (
    echo [失败] 建库失败
    pause
    exit /b 1
)

echo 正在导入建表脚本 schema.sql ...
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 farm_irrigation < "src\main\resources\schema.sql"
if errorlevel 1 (
    echo [失败] 建表脚本导入失败
    pause
    exit /b 1
)
echo   建表完成

echo 正在导入初始数据 data.sql ...
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 farm_irrigation < "src\main\resources\data.sql"
if errorlevel 1 (
    echo [失败] 数据导入失败
    pause
    exit /b 1
)
echo   数据导入完成

echo.
echo ================================================
echo   数据库初始化完成！
echo ================================================
echo   数据库名：farm_irrigation
echo   连接参数：127.0.0.1:3307 / root / 123456
echo.
echo   现在可以双击 一键启动.bat 启动系统了
echo.
pause
exit /b 0
