@echo off
setlocal enabledelayedexpansion

echo Checking for Python...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Python not found. Trying 'py' command...
    py --version >nul 2>&1
    if !errorlevel! neq 0 (
        echo ERROR: Python is not installed or not in PATH.
        pause
        exit /b 1
    )
    set PY_CMD=py
) else (
    set PY_CMD=python
)

echo Installing/Updating dependencies...
%PY_CMD% -m pip install -r requirements.txt

echo.
echo Starting Aurora Audio Studio...
%PY_CMD% run.py
pause
