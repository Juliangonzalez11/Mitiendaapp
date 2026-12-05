@echo off
rem -------------------------------------------------------------------
rem  Run Cool-Lavoisier project (Next.js) on Windows
rem -------------------------------------------------------------------

rem Change to the directory where this batch file resides
cd /d "%~dp0"

rem Optional: install missing npm packages
echo Installing npm dependencies (if needed)...
npm install

rem Start the Next.js development server in a new console window
echo Starting Next.js development server...
start "NextDev" cmd /k "npm run dev"

rem Wait a few seconds for the server to start
timeout /t 5 >nul

rem Open the default browser to the local URL (adjust port if needed)
start "" http://localhost:3000

rem Keep this batch file window open so you can see any messages
pause
