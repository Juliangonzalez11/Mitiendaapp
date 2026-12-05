@echo off
rem --------------------------------------------------------------
rem  Run Cool-Lavoisier (Next.js) on Windows – forces port 3001
rem --------------------------------------------------------------

rem Change to the directory where this batch file is located
cd /d "%~dp0"

rem --------------------------------------------------------------
rem  Kill any existing Node.js process that may be using port 3000
rem  (optional – comment out if you do not want to terminate other Node apps)
rem --------------------------------------------------------------
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do (
    echo Killing process PID %%a that is using port 3000...
    taskkill /F /PID %%a >nul 2>&1
)

rem --------------------------------------------------------------
rem  Install npm dependencies if missing
rem --------------------------------------------------------------
echo Installing npm dependencies (if needed)...
npm install

rem --------------------------------------------------------------
rem  Start Next.js dev server on port 3001
rem --------------------------------------------------------------
set "PORT=3001"
echo Starting Next.js development server on port %PORT%...
start "NextDev" cmd /k "npm run dev"

rem Give the server a few seconds to start
timeout /t 5 >nul

rem Open the default browser to the correct URL
echo Opening browser at http://localhost:%PORT%
start "" http://localhost:%PORT%

rem Keep this window open to show any messages
pause
