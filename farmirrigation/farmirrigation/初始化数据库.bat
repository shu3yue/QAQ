@echo off
chcp 65001 >nul
title 初始化数据库（MySQL 8 - 3307）
cd /d %~dp0

echo ================================================
echo   初始化数据库（仅需首次运行一次）
echo   说明：应用首次启动时也会自动建表，本脚本用于手动初始化
echo ================================================
echo.

:: ---------- 自动检测 mysql.exe 路径 ----------
set "MYSQL_EXE="
where mysql >nul 2>&1 && for /f "delims=" %%i in ('where mysql') do if not defined MYSQL_EXE set "MYSQL_EXE=%%i"
if not defined MYSQL_EXE for %%P in (
  "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
  "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe"
  "C:\Program Files\MySQL\MySQL Server 8.3\bin\mysql.exe"
  "C:\Program Files\MySQL\MySQL Server 8.2\bin\mysql.exe"
  "C:\Program Files\MySQL\MySQL Server 8.1\bin\mysql.exe"
  "C:\Users\Administrator\mysql8\mysql-8.0.28-winx64\bin\mysql.exe"
  "C:\mysql8\mysql-8.0.28-winx64\bin\mysql.exe"
  "%~dp0mysql8\mysql-8.0.28-winx64\bin\mysql.exe"
) do if not defined MYSQL_EXE if exist %%~P set "MYSQL_EXE=%%~P"
if not defined MYSQL_EXE for /d %%D in ("C:\Program Files\MySQL\MySQL Server *") do if not defined MYSQL_EXE if exist "%%~D\bin\mysql.exe" set "MYSQL_EXE=%%~D\bin\mysql.exe"
if not defined MYSQL_EXE for /d %%D in ("C:\Program Files (x86)\MySQL\MySQL Server *") do if not defined MYSQL_EXE if exist "%%~D\bin\mysql.exe" set "MYSQL_EXE=%%~D\bin\mysql.exe"

if not defined MYSQL_EXE (
    echo [错误] 未检测到 mysql.exe，请先安装 MySQL 8.0 并确保 bin 目录在 PATH 中，
    echo        或编辑本文件顶部手动指定：set "MYSQL_EXE=你的mysql.exe完整路径"
    echo.
    pause
    exit /b
)
echo MySQL 路径：%MYSQL_EXE%

:: ---------- 检查 SQL 文件 ----------
if not exist "src\main\resources\schema.sql" (
    echo [错误] 未找到 src\main\resources\schema.sql
    pause
    exit /b
)
if not exist "src\main\resources\data.sql" (
    echo [错误] 未找到 src\main\resources\data.sql
    pause
    exit /b
)

:: ---------- 探测 MySQL 是否在 3307 监听 ----------
"%MYSQL_EXE%" -uroot -p123456 -h127.0.0.1 -P3307 -e "SELECT 1" >nul 2>&1
if errorlevel 1 (
    echo.
    echo [错误] 无法连接 127.0.0.1:3307 的 MySQL（root / 123456）。
    echo        请确认：
    echo          1. MySQL 8.0 已安装并启动；
    echo          2. 端口为 3307、root 密码为 123456；
    echo          3. 若装在默认 3306 端口，请改 application.properties 的端口为 3306，
    echo             或重装/修改 MySQL 端口为 3307。
    echo.
    pause
    exit /b
)

:: ---------- 建库 ----------
echo.
echo 正在创建数据库 farm_irrigation ...
"%MYSQL_EXE%" -uroot -p123456 -h127.0.0.1 -P3307 --default-character-set=utf8mb4 -e "CREATE DATABASE IF NOT EXISTS farm_irrigation DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
if errorlevel 1 (
    echo [失败] 建库失败
    pause
    exit /b
)

:: ---------- 导入建表脚本 ----------
echo 正在导入建表脚本 schema.sql ...
"%MYSQL_EXE%" -uroot -p123456 -h127.0.0.1 -P3307 --default-character-set=utf8mb4 farm_irrigation < "src\main\resources\schema.sql"
if errorlevel 1 (
    echo [失败] 建表脚本导入失败
    pause
    exit /b
)
echo   建表完成

:: ---------- 导入初始数据 ----------
echo 正在导入初始数据 data.sql ...
"%MYSQL_EXE%" -uroot -p123456 -h127.0.0.1 -P3307 --default-character-set=utf8mb4 farm_irrigation < "src\main\resources\data.sql"
if errorlevel 1 (
    echo [失败] 数据导入失败
    pause
    exit /b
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
