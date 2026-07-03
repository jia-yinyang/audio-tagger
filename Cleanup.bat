@echo off
REM Aurora Audio Studio - Cleanup Script
REM This script removes the built executable and build artifacts
REM Useful if you need to rebuild or free up space

cls
echo.
echo ========================================
echo Aurora Audio Studio - Cleanup
echo ========================================
echo.
echo This will remove:
echo   • Output folder (built executables)
echo   • build folder (build artifacts)
echo   • dist folder (distribution files)
echo.
echo Your source code will NOT be deleted:
echo   • frontend/ folder
echo   • backend/ folder
echo   • .py files
echo   • .txt files
echo.
set /p confirm="Are you sure? (Y/N): "

if /i "%confirm%"=="Y" (
    echo.
    echo Cleaning up...
    
    if exist "Output" (
        rmdir /s /q "Output"
        echo   ✓ Removed Output folder
    )
    
    if exist "build" (
        rmdir /s /q "build"
        echo   ✓ Removed build folder
    )
    
    if exist "dist" (
        rmdir /s /q "dist"
        echo   ✓ Removed dist folder
    )
    
    if exist "*.spec" (
        for %%F in (*.spec) do if not "%%F"=="build.spec" (
            del "%%F"
            echo   ✓ Removed %%F
        )
    )
    
    echo.
    echo ========================================
    echo ✓ Cleanup Complete!
    echo ========================================
    echo.
    echo To rebuild, run: build.bat
    echo.
) else (
    echo Cancelled.
    exit /b 1
)

pause
