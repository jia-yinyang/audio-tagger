@echo off
REM Aurora Audio Studio - Build Script
REM This script builds the executable from the Python source

echo.
echo ========================================
echo Aurora Audio Studio - Build Script
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo Error: Python is not installed or not in PATH
    echo Please install Python from https://www.python.org/
    pause
    exit /b 1
)

echo Step 1: Installing PyInstaller...
pip install pyinstaller --quiet
if errorlevel 1 (
    echo Error: Failed to install PyInstaller
    pause
    exit /b 1
)

echo Step 2: Installing application dependencies...
pip install -r requirements.txt --quiet
if errorlevel 1 (
    echo Error: Failed to install dependencies
    pause
    exit /b 1
)

echo Step 3: Building executable...
echo Please wait, this may take a few minutes...
pyinstaller build.spec --distpath ./Output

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
echo Executable created at: Output\Aurora Audio Studio\Aurora Audio Studio.exe
echo.
echo You can now run the application by:
echo 1. Double-clicking: Output\Aurora Audio Studio\Aurora Audio Studio.exe
echo 2. Or running the "run.bat" file in this folder
echo.
pause
