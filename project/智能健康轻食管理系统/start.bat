@echo off
setlocal
cd /d "%~dp0"
title Health Light Ordering System

echo ==========================================
echo   Health Light Ordering System
echo ==========================================
echo.

set "JAVA_EXE=%~dp0runtime\bin\java.exe"
if exist "%JAVA_EXE%" goto run

set "JAVA_EXE=java"
where java >nul 2>nul
if errorlevel 1 goto nojava

:run
echo Starting server, please wait...
echo URL: http://localhost:8086
echo Close this window to stop the server.
echo.
start "" "http://localhost:8086"
"%JAVA_EXE%" -Dfile.encoding=UTF-8 -jar "%~dp0health-light.jar"
echo.
echo Server stopped.
pause
exit /b 0

:nojava
echo [ERROR] Java runtime not found.
echo Please make sure the "runtime" folder is complete,
echo or install JDK 8 or later and try again.
pause
exit /b 1
