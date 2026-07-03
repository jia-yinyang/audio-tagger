@echo off
REM Aurora Audio Studio - One-Click Setup and Run
REM This script builds and runs the application in one go

cls
echo.
echo ========================================
echo Aurora Audio Studio
echo Setup and Run
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python from https://www.python.org/
    echo Make sure to check "Add Python to PATH" during installation
    pause
    exit /b 1
)

echo Python found: 
python --version
echo.

REM Check if exe already exists
if exist "Output\Aurora Audio Studio\Aurora Audio Studio.exe" (
    echo Executable found. Running application...
    echo.
    timeout /t 2
    "Output\Aurora Audio Studio\Aurora Audio Studio.exe"
) else (
    echo Building application for the first time...
    echo This may take a few minutes.
    echo.
    
    echo Installing PyInstaller...
    pip install pyinstaller --quiet
    
    echo Installing dependencies...
    pip install -r requirements.txt --quiet
    
    echo Building executable...
    pyinstaller build.spec --distpath ./Output --noconfirm --quiet
    
    if errorlevel 1 (
        echo.
        echo Error: Build failed
        pause
        exit /b 1
    )
    
    echo.
    echo ========================================
    echo Build Complete!
    echo ========================================
    echo.
    echo Launching application...
    echo.
    timeout /t 2
    
    "Output\Aurora Audio Studio\Aurora Audio Studio.exe"
)
