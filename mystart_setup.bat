@echo off
cd /d "%~dp0"
echo ====================================================
echo Aurora Audio Studio - Full Setup and Launch
echo ====================================================
echo 1. Checking Python environment...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Python not found! Please install Python 3.8+ and add it to PATH.
    pause
    exit /b 1
)

echo 2. Installing required Python libraries...
python -m pip install -r requirements.txt

echo 3. Launching Aurora Audio Studio...
set AURORA_ENV=desktop
python run.py --desktop
pause
