@echo off
chcp 936 >nul 2>&1
setlocal
cd /d "%~dp0"

echo ============================================================
echo   Farm Irrigation Inspection System - One-Click Start
echo   [v2-ASCII]
echo ============================================================
echo.

rem ================= Step 1: Java =================
echo [1/4] Checking Java ...
where javaw >nul 2>&1
if errorlevel 1 goto no_java
echo   Java OK

rem ================= Step 2: JAR =================
echo [2/4] Checking application jar ...
set "JAR=target\farmirrigation-0.0.1-SNAPSHOT.jar"
if not exist "%JAR%" goto no_jar
echo   JAR: %JAR%

rem ================= Step 3: MySQL =================
echo [3/4] Checking MySQL ...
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
rem bundled mysql under this project: mysql8\mysql-*\bin
for /d %%D in ("%~dp0mysql8\mysql-*") do (
  if exist "%%~D\bin\mysql.exe" if not defined MYSQL_EXE set "MYSQL_EXE=%%~D\bin\mysql.exe"
  if exist "%%~D\bin\mysqld.exe" if not defined MYSQLD_EXE set "MYSQLD_EXE=%%~D\bin\mysqld.exe"
)

rem if 3307 is already reachable, go ahead
if defined MYSQL_EXE (
    "%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 -e "SELECT 1" >nul 2>&1
    if not errorlevel 1 goto mysql_running
)

rem try Windows service MySQL80 / MySQL
sc query MySQL80 >nul 2>&1 && (
    net start MySQL80 >nul 2>&1
    goto wait_mysql
)
sc query MySQL >nul 2>&1 && (
    net start MySQL >nul 2>&1
    goto wait_mysql
)

rem start mysqld.exe directly
if defined MYSQLD_EXE (
    echo   Starting MySQL via mysqld.exe ...
    start "mysqld" /min "%MYSQLD_EXE%"
    goto wait_mysql
)

echo   [WARN] MySQL not found; assuming 3307 is ready.
echo          If login says cannot connect, run the MySQL installer first.
goto mysql_done

:wait_mysql
set WT=0
:wait_m
timeout /t 2 /nobreak >nul
set /a WT+=1
if %WT% GEQ 30 (
    echo [ERROR] MySQL start timeout on port 3307.
    echo         Make sure service is running and root password is 123456.
    pause
    exit /b 1
)
if defined MYSQL_EXE (
    "%MYSQL_EXE%" --host=127.0.0.1 --port=3307 --user=root --password=123456 -e "SELECT 1" >nul 2>&1
    if errorlevel 1 goto wait_m
)
goto mysql_done

:mysql_running
echo   MySQL OK (3307)
:mysql_done

rem ================= Step 4: start app =================
echo [4/4] Starting system ...
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 8083 -State Listen -EA SilentlyContinue | %% { Stop-Process -Id $_.OwningProcess -Force }" >nul 2>&1
start "farm-server" /min javaw -jar "%JAR%"

set AT=0
:wait_a
timeout /t 2 /nobreak >nul
set /a AT+=1
if %AT% GEQ 40 goto app_timeout
powershell -NoProfile -Command "try{Invoke-WebRequest http://localhost:8083/ -UseBasicParsing -TimeoutSec 2|Out-Null;exit 0}catch{exit 1}" >nul 2>&1
if errorlevel 1 goto wait_a

echo.
echo ============================================================
echo   STARTED SUCCESSFULLY!
echo   URL : http://localhost:8083
echo   User: admin / ops / inspector   Pass: 123456
echo ============================================================
echo.
echo   Note: first start will auto-create tables (MySQL must be on 3307).
echo.
echo   Press any key to open browser...
pause >nul
start "" http://localhost:8083
exit /b 0

:no_java
echo [ERROR] Java not found. Install JDK 17+ and add it to PATH.
pause
exit /b 1

:no_jar
echo [ERROR] Jar not found: target\farmirrigation-0.0.1-SNAPSHOT.jar
pause
exit /b 1

:app_timeout
echo [ERROR] App start timeout. Port 8083 may be occupied, or check the app log.
pause
exit /b 1
