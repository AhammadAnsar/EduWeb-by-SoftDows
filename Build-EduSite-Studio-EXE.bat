@echo off
title EduSite Studio - Windows Desktop EXE Builder
echo ==========================================================
echo   EduSite Studio - Offline PC Software (.EXE) Builder
echo ==========================================================
echo.
echo [Step 1] Installing project dependencies...
call npm install --legacy-peer-deps
if %errorlevel% neq 0 (
  echo [Error] npm install failed. Please check Node.js installation.
  pause
  exit /b %errorlevel%
)
echo.
echo [Step 2] Building EduSite Studio.exe...
call npm run desktop:exe
echo.
echo Done! Check the "release\EduSite Studio-win32-x64\EduSite Studio.exe" folder.
pause
