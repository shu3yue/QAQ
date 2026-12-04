@echo off
chcp 65001 >nul
title 智能健康轻食管理系统
cd /d "%~dp0"

echo ==========================================
echo   智能健康轻食管理系统
echo ==========================================
echo.

set "JAVA_EXE=%~dp0runtime\bin\java.exe"
if exist "%JAVA_EXE%" goto run

set "JAVA_EXE=java"
where java >nul 2>nul
if errorlevel 1 goto nojava

:run
echo 正在启动服务，请稍候...
echo 启动成功后浏览器会自动打开：http://localhost:8086
echo 关闭本窗口即可停止服务。
echo.
start "" http://localhost:8086
"%JAVA_EXE%" -jar "%~dp0health-light.jar"
echo.
echo 服务已停止。
pause
exit /b 0

:nojava
echo [错误] 未找到 Java 运行环境。
echo 请确认 runtime 文件夹完整，或安装 JDK 8 及以上版本后重试。
pause
exit /b 1
