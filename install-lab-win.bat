@echo off
setlocal
cd /d "%~dp0"
echo Starting lab environment setup...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-lab-win.ps1"
