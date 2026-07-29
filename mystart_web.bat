@echo off
cd /d "%~dp0"
echo ====================================================
echo Starting Aurora Audio Studio (Web Browser Mode)
echo ====================================================
set AURORA_ENV=web
python run.py --web
if %errorlevel% neq 0 (
    py run.py --web
)
