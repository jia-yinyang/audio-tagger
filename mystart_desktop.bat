@echo off
cd /d "%~dp0"
echo ====================================================
echo Starting Aurora Audio Studio (Desktop App Mode)
echo ====================================================
set AURORA_ENV=desktop
python run.py --desktop
if %errorlevel% neq 0 (
    py run.py --desktop
)
