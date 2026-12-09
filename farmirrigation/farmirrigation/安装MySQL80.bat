@echo off
chcp 936 >nul 2>&1
setlocal
cd /d "%~dp0"

echo ============================================================
echo   MySQL 8.0 Auto Installer   [v2-ASCII]
echo   Port: 3307   User: root   Password: 123456
echo   Database: farm_irrigation
echo   Please run this file as Administrator.
echo ============================================================
echo.

rem ---- require administrator ----
net session >nul 2>&1
if errorlevel 1 (
    echo Requesting administrator privileges...
    powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
    exit /b
)

echo [1/2] Installing MySQL 8.0 ...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0InstallMySQL80.ps1"
if errorlevel 1 goto fail_install

echo.
echo [2/2] Initializing database farm_irrigation ...

rem ---- locate mysql.exe ----
set "MYSQL_EXE="
for /d %%D in ("%~dp0mysql8\mysql-*") do if not defined MYSQL_EXE if exist "%%~D\bin\mysql.exe" set "MYSQL_EXE=%%~D\bin\mysql.exe"
if not defined MYSQL_EXE for %%P in ("C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" "C:\Program Files\MySQL\MySQL Server 8.3\bin\mysql.exe") do if not defined MYSQL_EXE if exist "%%~P" set "MYSQL_EXE=%%~P"
if not defined MYSQL_EXE for /f "delims=" %%i in ('where mysql 2^>nul') do if not defined MYSQL_EXE set "MYSQL_EXE=%%i"
if not defined MYSQL_EXE goto no_mysql
echo Using: %MYSQL_EXE%

if not exist "src\main\resources\schema.sql" goto no_sql
if not exist "src\main\resources\data.sql" goto no_sql

"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 -e "CREATE DATABASE IF NOT EXISTS farm_irrigation DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
if errorlevel 1 goto db_fail

rem ---- skip import if database already has the sys_user table ----
set "TBL_CNT=0"
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 -N -B -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='farm_irrigation' AND table_name='sys_user';" > "%TEMP%\fi_tbl.txt" 2>nul
if exist "%TEMP%\fi_tbl.txt" set /p TBL_CNT=<"%TEMP%\fi_tbl.txt"
del "%TEMP%\fi_tbl.txt" >nul 2>&1
if not "%TBL_CNT%"=="0" goto db_ready
echo Database is empty, importing initial data ...

echo Creating tables (schema.sql) ...
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 farm_irrigation < "src\main\resources\schema.sql"
if errorlevel 1 goto schema_fail

echo Importing data (data.sql) ...
"%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 --default-character-set=utf8mb4 farm_irrigation < "src\main\resources\data.sql"
if errorlevel 1 goto data_fail

:db_ready
echo.
echo ============================================================
echo   DONE. Double-click Start.bat to launch the system.
echo   Login: admin / ops / inspector   Password: 123456
echo ============================================================
pause
exit /b 0

:fail_install
echo.
echo [ERROR] MySQL installation failed. See messages above.
pause
exit /b 1

:no_mysql
echo [ERROR] mysql.exe not found. MySQL installation may have failed.
pause
exit /b 1

:no_sql
echo [ERROR] src\main\resources\schema.sql or data.sql not found.
echo         Please run this script from the project root folder.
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
