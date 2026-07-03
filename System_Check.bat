@echo off
REM Aurora Audio Studio - System Check
REM This script verifies your system is ready to build the app

cls
echo.
echo ========================================
echo Aurora Audio Studio - System Check
echo ========================================
echo.

REM Check Python
echo [1/5] Checking Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo   ✗ Python NOT found
    echo   Download from: https://www.python.org/downloads/
    goto error
) else (
    for /f "tokens=*" %%a in ('python --version 2^>^&1') do (
        echo   ✓ Found: %%a
    )
)

REM Check pip
echo.
echo [2/5] Checking pip...
pip --version >nul 2>&1
if errorlevel 1 (
    echo   ✗ pip NOT found
    goto error
) else (
    for /f "tokens=*" %%a in ('pip --version 2^>^&1') do (
        echo   ✓ Found: %%a
    )
)

REM Check requirements file
echo.
echo [3/5] Checking requirements.txt...
if exist "requirements.txt" (
    echo   ✓ requirements.txt found
) else (
    echo   ✗ requirements.txt NOT found
    goto error
)

REM Check source code
echo.
echo [4/5] Checking source code...
if exist "run_app.py" (
    echo   ✓ run_app.py found
) else (
    echo   ✗ run_app.py NOT found
    goto error
)

if exist "backend" (
    echo   ✓ backend/ directory found
) else (
    echo   ✗ backend/ directory NOT found
    goto error
)

if exist "frontend" (
    echo   ✓ frontend/ directory found
) else (
    echo   ✗ frontend/ directory NOT found
    goto error
)

REM Check build config
echo.
echo [5/5] Checking build configuration...
if exist "build.spec" (
    echo   ✓ build.spec found
) else (
    echo   ✗ build.spec NOT found
    goto error
)

echo.
echo ========================================
echo ✓ All Checks Passed!
echo ========================================
echo.
echo Your system is ready to build Aurora Audio Studio.
echo.
echo Next step: Double-click "Setup and Run.bat"
echo.
pause
exit /b 0

:error
echo.
echo ========================================
echo ✗ System Check Failed
echo ========================================
echo.
echo Please fix the issues above and try again.
echo.
pause
exit /b 1
