@echo off
echo ============================================
echo   🌐 全球信息情报中心 - Intel Hub
echo ============================================
echo.
echo 启动选项:
echo   1. 启动仪表盘服务器
echo   2. 执行信息采集
echo   3. 导出待分析数据
echo   4. 完整流程（采集 + 查看）
echo.
set /p choice="选择 (1-4): "

if "%choice%"=="1" goto server
if "%choice%"=="2" goto collect
if "%choice%"=="3" goto analyze
if "%choice%"=="4" goto full
goto end

:server
echo 启动服务器 http://localhost:3456 ...
node intel-hub\server.mjs
goto end

:collect
echo 执行信息采集...
node intel-hub\collect.mjs
goto end

:analyze
echo 导出待分析数据...
node intel-hub\analyze.mjs
goto end

:full
echo 执行信息采集...
node intel-hub\collect.mjs
echo.
echo 启动服务器...
start http://localhost:3456
node intel-hub\server.mjs
goto end

:end
pause
