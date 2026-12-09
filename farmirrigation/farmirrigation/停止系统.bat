@echo off
chcp 936 >nul
echo Stopping farm irrigation system...
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 8083 -State Listen -EA SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }" >nul 2>&1
taskkill /F /IM javaw.exe /FI "WINDOWTITLE eq farm-server*" >nul 2>&1
echo Stopped.
timeout /t 2 >nul
