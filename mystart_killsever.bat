@echo off
title Aurora Audio Studio - Kill Server
cd /d "%~dp0"

echo ====================================================
echo Aurora Audio Studio - Shutting Down Server
echo ====================================================
echo.

echo [1/3] Stopping processes listening on port 8000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 2^>nul') do (
    if not "%%a"=="0" (
        echo   Killing PID %%a...
        taskkill /f /pid %%a >nul 2>&1
    )
)

echo [2/3] Stopping background Python app processes...
powershell -NoProfile -ExecutionPolicy Bypass -Command "^
    $procs = Get-Process -Name 'python', 'pythonw' -ErrorAction SilentlyContinue | Where-Object { ^
        try { ^
            $cmd = (Get-WmiObject Win32_Process -Filter \"ProcessId=$($_.Id)\").CommandLine; ^
            $cmd -like '*run.py*' -or $cmd -like '*run_app.py*' -or $cmd -like '*uvicorn*' -or $cmd -like '*backend.main*' ^
        } catch { $false } ^
    }; ^
    if ($procs) { ^
        $procs | ForEach-Object { Write-Host '  Terminating PID' $_.Id; Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue } ^
    } else { ^
        Write-Host '  No active app processes found.' ^
    } ^
"

echo [3/3] Verifying port 8000 status...
timeout /t 1 /nobreak >nul
netstat -aon | findstr :8000 >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARNING] Port 8000 still appears active. Forcing taskkill...
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000') do taskkill /f /pid %%a /t >nul 2>&1
) else (
    echo [SUCCESS] Port 8000 is clean.
)

echo.
echo ====================================================
echo Server has been COMPLETELY SHUT DOWN.
echo Run mystart.bat or mystart_server.bat to start it again.
echo ====================================================
echo.
pause
