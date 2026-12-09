@echo off
chcp 936 >nul 2>&1
setlocal
cd /d "%~dp0"

echo ============================================================
echo   Init database farm_irrigation   [v2-ASCII]
echo ============================================================
echo.

set "MYSQL_EXE="
for /d %%D in ("%~dp0mysql8\mysql-*") do if not defined MYSQL_EXE if exist "%%~D\bin\mysql.exe" set "MYSQL_EXE=%%~D\bin\mysql.exe"
if not defined MYSQL_EXE for %%P in ("C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" "C:\Program Files\MySQL\MySQL Server 8.3\bin\mysql.exe") do if not defined MYSQL_EXE if exist "%%~P" set "MYSQL_EXE=%%~P"
if not defined MYSQL_EXE for /f "delims=" %%i in ('where mysql 2^>nul') do if not defined MYSQL_EXE set "MYSQL_EXE=%%i"
if not defined MYSQL_EXE goto no_mysql
echo Using: %MYSQL_EXE%

if not exist "src\main\resources\schema.sql" goto no_sql
if not exist "src\main\resources\data.sql" goto no_sql

"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 -e "SELECT 1" >nul 2>&1
if errorlevel 1 goto db_fail

echo Creating database farm_irrigation ...
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 -e "CREATE DATABASE IF NOT EXISTS farm_irrigation DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
if errorlevel 1 goto db_fail

echo Creating tables (schema.sql) ...
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 farm_irrigation < "src\main\resources\schema.sql"
if errorlevel 1 goto schema_fail

echo Importing data (data.sql) ...
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 farm_irrigation < "src\main\resources\data.sql"
if errorlevel 1 goto data_fail

echo.
echo ============================================================
echo   Database initialized successfully.
echo   Address: 127.0.0.1:3307   User: root   Password: 123456
echo ============================================================
pause
exit /b 0

:no_mysql
echo [ERROR] mysql.exe not found. Run InstallMySQL80 first.
pause
exit /b 1

:no_sql
echo [ERROR] schema.sql or data.sql not found in src\main\resources.
pause
exit /b 1

:db_fail
echo [ERROR] Cannot connect to MySQL at 127.0.0.1:3307 (root/123456).
pause
exit /b 1

:schema_fail
echo [ERROR] schema.sql import failed.
pause
exit /b 1

:data_fail
echo [ERROR] data.sql import failed.
pause
exit /b 1
