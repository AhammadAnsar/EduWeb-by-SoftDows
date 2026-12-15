@echo off
title EduSite Studio - Launch Desktop App
echo ==========================================================
echo   EduSite Studio - Launching Desktop Application...
echo ==========================================================
echo.
if not exist "node_modules" (
  echo Installing dependencies first...
  call npm install --legacy-peer-deps
)
call npm run desktop:start
pause
