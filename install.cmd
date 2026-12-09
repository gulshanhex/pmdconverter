@echo off
cd /d "%~dp0"
echo Starting PMD Converter setup...
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js is missing. Install Node.js 24.22.3+ and retry.
 exit /b 1
)
node scripts\setup.mjs %*
exit /b %errorlevel%
