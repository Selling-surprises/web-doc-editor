@echo off
chcp 65001 >nul
pushd "%~dp0"
title 网页文档编辑器
where node >nul 2>&1 || (
echo.
echo 未检测到 Node.js，请先安装：https://nodejs.org/zh-cn/download
pause & exit /b
)
if not exist "node_modules" (
echo.
echo 首次运行，正在安装依赖...
call npm config set registry https://registry.npmmirror.com
call npm install || (echo. & echo 依赖安装失败，请看上方报错 & pause & exit /b)
)
:Menu
setlocal enabledelayedexpansion
REM 设置端口号
set "allowed=1 2 3 5 6 8 9"
set index=0
for %%d in (%allowed%) do (
set "allowed[!index!]=%%d"
set /a index+=1
)
set /a maxIndex=index-1
set /a firstIndex=!random! %% !index!
set "number=!allowed[%firstIndex%]!"
for /l %%i in (1,1,3) do (
set /a digit=!random! %% 10
set "number=!number!!digit!"
)
cls
echo.
echo   请选择：
echo.
echo 1、本机启动服务
echo.
echo 2、局域网启动服务
echo.
echo 3、停止服务
echo.
echo 0、退出
echo.
choice /C 1230 /N >nul
if errorlevel 4 exit /b
if errorlevel 3 taskkill /F /IM node.exe >nul 2>&1 & pause & goto menu
if errorlevel 2 (
for /f %%i in ('powershell -NoProfile -Command "(Get-NetIPAddress -AddressFamily IPv4 | ? {$_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*'})[0].IPAddress"') do set "myip=%%i"
start "" cmd /k npx vite --host %myip% --port %number%
timeout /t 3 /nobreak >nul
start http://%myip%:%number%/
goto menu
)
start "" cmd /k npx vite --host 127.0.0.1 --port %number%
timeout /t 3 /nobreak >nul
start http://127.0.0.1:%number%/
goto Menu
