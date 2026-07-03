@echo off
title Aurora Audio Studio Launcher
cls
echo ===================================================
echo   Aurora Audio Studio - Restarting ^& Launching
echo ===================================================
echo.

echo Step 1: Stopping any running servers...
:: Kill any processes running on port 8000
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000') do (
    taskkill /f /pid %%a >nul 2>&1
)
:: Kill any lingering app processes
taskkill /f /im "Aurora Audio Studio.exe" >nul 2>&1
echo   [Done] All previous instances stopped.
echo.

echo Step 2: Starting the standalone application...
if exist "Output\Aurora Audio Studio\Aurora Audio Studio.exe" (
    echo Launching built executable...
    start "" "Output\Aurora Audio Studio\Aurora Audio Studio.exe"
) else (
    echo Built executable not found. Running from Python source...
    :: Install dependencies if python is available
    python --version >nul 2>&1
    if errorlevel 1 (
        echo Error: Neither the compiled executable nor Python was found.
        echo Please run 'Setup and Run.bat' first to build the app.
        pause
        exit /b 1
    )
    start "" python run.py
)

echo.
echo ===================================================
echo   App launched successfully in a standalone window!
echo ===================================================
echo.
timeout /t 3
exit
