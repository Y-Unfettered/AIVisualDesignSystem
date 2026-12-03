@echo off
setlocal enabledelayedexpansion
title Visual Asset Workbench
rem AI Signature: WorkBuddy | 2026-12-02 | Launch the asset workbench instead of the static Finder demo

set "WB_DIR=%~dp007-Demos\asset-workbench"
cd /d "%WB_DIR%" || goto :fail

rem Reuse an already running workbench instead of starting a second Vite instance.
curl -s -o nul "http://127.0.0.1:5199/" && goto :open

if not exist "node_modules" (
  echo First run: installing dependencies...
  call npm install
  if errorlevel 1 goto :fail
)

echo Starting workbench server at 127.0.0.1:5199 ...
start "Workbench Server" /min npm run dev

set /a waited=0
:wait
curl -s -o nul "http://127.0.0.1:5199/" && goto :open
ping -n 2 127.0.0.1 >nul
set /a waited+=1
if !waited! lss 30 goto :wait

echo Timed out waiting for the server. Start it manually with: npm run dev
pause
exit /b 1

:open
start "" "http://127.0.0.1:5199"
echo.
echo Workbench ready: http://127.0.0.1:5199
echo Close the "Workbench Server" window to stop the server.
ping -n 4 127.0.0.1 >nul
exit /b 0

:fail
echo.
echo Failed to start. Check Node.js 22+ and npm 10+, then try again.
pause
exit /b 1
