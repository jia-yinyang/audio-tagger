@echo off
cd /d "%~dp0"
echo ====================================================
echo Aurora Audio Studio - Server & Dependencies Start
echo ====================================================
echo Installing/Updating dependencies...
python -m pip install -r requirements.txt
echo.
echo Starting Server...
python run.py
pause
