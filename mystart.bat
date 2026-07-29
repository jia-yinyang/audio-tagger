@echo off
cd /d "%~dp0"
echo ====================================================
echo Starting Aurora Audio Studio (Quick Launcher)
echo ====================================================
echo.
python run.py
if %errorlevel% neq 0 (
    echo.
    echo Retrying with 'py' launcher...
    py run.py
)
pause
