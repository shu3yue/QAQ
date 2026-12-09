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
set "MYSQL_BIN="

if exist "C:\Users\Administrator\mysql8\mysql-8.0.28-winx64\bin\mysqld.exe" set "MYSQL_BIN=C:\Users\Administrator\mysql8\mysql-8.0.28-winx64\bin"
if not defined MYSQL_BIN if exist "C:\mysql8\mysql-8.0.28-winx64\bin\mysqld.exe" set "MYSQL_BIN=C:\mysql8\mysql-8.0.28-winx64\bin"
if not defined MYSQL_BIN if exist "%~dp0mysql8\mysql-8.0.28-winx64\bin\mysqld.exe" set "MYSQL_BIN=%~dp0mysql8\mysql-8.0.28-winx64\bin"

if defined MYSQL_BIN goto mysql_found
goto mysql_skip

:mysql_found
set "MYSQLD=%MYSQL_BIN%\mysqld.exe"
set "MYSQL_EXE=%MYSQL_BIN%\mysql.exe"
set "MYSQL_INI="
if exist "%MYSQL_BIN%\..\..\my.ini" set "MYSQL_INI=%MYSQL_BIN%\..\..\my.ini"
if not defined MYSQL_INI if exist "%MYSQL_BIN%\..\my.ini" set "MYSQL_INI=%MYSQL_BIN%\..\my.ini"

rem Check if MySQL already running
"%MYSQL_EXE%" -uroot -p123456 -h127.0.0.1 -P3307 -e "SELECT 1" >nul 2>&1
if not errorlevel 1 goto mysql_running

echo   Starting MySQL...
if defined MYSQL_INI (
    start "mysqld" /min "%MYSQLD%" --defaults-file="%MYSQL_INI%"
) else (
    start "mysqld" /min "%MYSQLD%"
)

rem Wait up to 60 seconds
set WT=0
:wait_m
timeout /t 2 /nobreak >nul
set /a WT+=1
if %WT% GEQ 30 (
    echo [ERROR] MySQL timeout
    pause
    exit /b 1
)
"%MYSQL_EXE%" -uroot -p123456 -h127.0.0.1 -P3307 -e "SELECT 1" >nul 2>&1
if errorlevel 1 goto wait_m

:mysql_running
echo   MySQL OK
goto mysql_done

:mysql_skip
echo   [WARN] MySQL not found, assuming ready on 3307

:mysql_done

rem Step 4: Start App
echo [4/4] Starting system...
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 8083 -State Listen -EA SilentlyContinue | %% { Stop-Process -Id $_.OwningProcess -Force }" >nul 2>&1
start "farm-server" /min javaw -jar "%JAR%"

set AT=0
:wait_a
timeout /t 2 /nobreak >nul
set /a AT+=1
if %AT% GEQ 30 (
    echo [ERROR] App startup timeout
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
echo   User: admin / ops / inspector
echo   Pass: 123456
echo.
echo   Press any key to open browser...
pause >nul
start "" http://localhost:8083
