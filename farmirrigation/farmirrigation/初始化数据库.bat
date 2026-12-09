@echo off
chcp 65001 >nul
title 初始化数据库（MySQL 8 - 3307）
cd /d %~dp0

echo ================================================
echo   初始化数据库（仅需首次运行一次）
echo ================================================
echo.

:: ---------- 自动检测 MySQL 路径 ----------
set "MYSQL_EXE="
if exist "C:\Users\Administrator\mysql8\mysql-8.0.28-winx64\bin\mysql.exe" set "MYSQL_EXE=C:\Users\Administrator\mysql8\mysql-8.0.28-winx64\bin\mysql.exe"
if exist "C:\mysql8\mysql-8.0.28-winx64\bin\mysql.exe" set "MYSQL_EXE=C:\mysql8\mysql-8.0.28-winx64\bin\mysql.exe"
if exist "%~dp0mysql8\mysql-8.0.28-winx64\bin\mysql.exe" set "MYSQL_EXE=%~dp0mysql8\mysql-8.0.28-winx64\bin\mysql.exe"
:: 也检测系统 PATH
if not defined MYSQL_EXE (
    where mysql >nul 2>&1
    if not errorlevel 1 (
        for /f "delims=" %%i in ('where mysql') do set "MYSQL_EXE=%%i"
    )
)

if not defined MYSQL_EXE (
    echo [错误] 未检测到 mysql.exe，请确认 MySQL 已安装
    echo.
    echo 你可以手动指定路径：编辑本文件，在顶部添加一行：
    echo   set "MYSQL_EXE=你的mysql.exe完整路径"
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

:: ---------- 导入建表脚本 ----------
echo.
echo 正在导入建表脚本 schema.sql ...
"%MYSQL_EXE%" -uroot -p123456 -h127.0.0.1 -P3307 --default-character-set=utf8mb4 -e "CREATE DATABASE IF NOT EXISTS farm_irrigation DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
if errorlevel 1 (
    echo [失败] 无法连接 MySQL，请确认 MySQL 已启动（端口 3307，root 密码 123456）
    pause
    exit /b
)
"%MYSQL_EXE%" -uroot -p123456 -h127.0.0.1 -P3307 --default-character-set=utf8mb4 farm_irrigation -e "source src/main/resources/schema.sql"
if errorlevel 1 (
    echo [失败] 建表脚本导入失败
    pause
    exit /b
)
echo   建表完成

:: ---------- 导入初始数据 ----------
echo 正在导入初始数据 data.sql ...
"%MYSQL_EXE%" -uroot -p123456 -h127.0.0.1 -P3307 --default-character-set=utf8mb4 farm_irrigation -e "source src/main/resources/data.sql"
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
echo   包含 10 张表 + 完整演示数据
echo.
echo   现在可以双击 一键启动.bat 启动系统了
echo.
pause
