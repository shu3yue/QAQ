@echo off
setlocal enableextensions enabledelayedexpansion
title Jenkins LTS

REM ============================================================
REM  Double-click to start Jenkins LTS (JDK 21 + jenkins.war).
REM  Keep this window open; press Ctrl+C to stop Jenkins.
REM  Edit HTTP_PORT below if the port is already in use.
REM ============================================================
set "HTTP_PORT=8081"

REM ---- Locate jenkins.war (same folder as this .bat first, then Downloads) ----
set "WAR=%~dp0jenkins.war"
if not exist "%WAR%" (
    set "DL=%USERPROFILE%\Downloads"
    REM Resolve the real Downloads folder (handles OneDrive redirection)
    for /f "usebackq delims=" %%D in (`powershell -NoProfile -Command "(New-Object -ComObject Shell.Application).NameSpace('shell:Downloads').Self.Path" 2^>nul`) do set "DL=%%D"
    set "WAR=!DL!\jenkins.war"
)
if not exist "!WAR!" (
    echo [ERROR] jenkins.war not found: !WAR!
    echo Put jenkins.war in your Downloads folder, or in the same folder as this .bat.
    pause
    exit /b 1
)

REM ---- Locate java (PATH first, then JAVA_HOME) ----
set "JAVA_EXE=java"
where java >nul 2>nul
if errorlevel 1 (
    if defined JAVA_HOME (
        if exist "%JAVA_HOME%\bin\java.exe" set "JAVA_EXE=%JAVA_HOME%\bin\java.exe"
    )
)
where "%JAVA_EXE%" >nul 2>nul
if errorlevel 1 (
    echo [ERROR] java not found in PATH or JAVA_HOME. Please install JDK 21 first.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo   Jenkins LTS is starting...
echo   WAR  : !WAR!
echo   URL  : http://localhost:%HTTP_PORT%
echo   Java :
"%JAVA_EXE%" -version
echo   Press Ctrl+C in this window to stop Jenkins.
echo ============================================================
echo.

"%JAVA_EXE%" -jar "!WAR!" --httpPort=%HTTP_PORT%

echo.
echo Jenkins has stopped.
pause
endlocal
