@echo off
REM Aurora Audio Studio - Quick Start
REM This batch file runs the executable

setlocal enabledelayedexpansion

REM Check if the executable exists
if exist "Output\Aurora Audio Studio\Aurora Audio Studio.exe" (
    echo Starting Aurora Audio Studio...
    echo.
    "Output\Aurora Audio Studio\Aurora Audio Studio.exe"
) else (
    echo.
    echo ========================================
    echo Build Required
    echo ========================================
    echo.
    echo The executable has not been built yet.
    echo Please run "build.bat" first to create the executable.
    echo.
    echo Steps:
    echo 1. Double-click "build.bat" to build the application
    echo 2. After building, you can run this file to launch the app
    echo.
    pause
    exit /b 1
)
