@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ======================================
echo       CLUTCH CS2 - START SERVER
echo ======================================
node --version
if errorlevel 1 (
  echo Node.js is not installed or is not in PATH.
  echo Install Node.js 26 LTS, then open this file again.
  pause
  exit /b 1
)
node -e "if (Number(process.versions.node.split('.')[0]) < 26) process.exit(1)"
if errorlevel 1 (
  echo This project requires Node.js 26 LTS or newer.
  echo Install Node.js 26.14.0 LTS, then open this file again.
  pause
  exit /b 1
)
echo.
echo Starting local web server...
echo Open this address in your browser: http://localhost:3000
echo Stop the server with Ctrl+C in this window.
echo.
npm start
pause
