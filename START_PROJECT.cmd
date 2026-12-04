@echo off
setlocal
cd /d "%~dp0"
echo Travel Gallery Tracker - Thailand
echo For a local database, start MySQL in XAMPP before continuing.
echo For TiDB, use the cloud connection settings in .env.local.
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install a supported Node.js LTS version first.
  pause
  exit /b 1
)
if not exist "node_modules\next\package.json" (
  call npm install --no-audit --no-fund
  if errorlevel 1 goto failed
)
node scripts\setup-env.mjs
if errorlevel 1 goto failed
call npm run db:setup
if errorlevel 1 goto failed
echo.
echo Open http://127.0.0.1:3000 in your browser when Next.js is ready.
echo Admin login: use ADMIN_PASSWORD from .env.local
echo Keep this window open while using the website.
call npm run dev
exit /b %errorlevel%
:failed
echo.
echo Setup did not finish. Check the message above.
echo Check the database connection settings in .env.local.
echo See README.md for detailed instructions.
pause
exit /b 1
