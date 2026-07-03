#!/usr/bin/env pwsh
# Aurora Audio Studio - PowerShell Build Script

Write-Host "`n" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Aurora Audio Studio - Build Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "`n"

# Check if Python is installed
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✓ Python found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Error: Python is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Python from https://www.python.org/" -ForegroundColor Yellow
    Write-Host "Make sure to check 'Add Python to PATH' during installation" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "`nStep 1: Installing PyInstaller..." -ForegroundColor Cyan
pip install pyinstaller --quiet

Write-Host "Step 2: Installing application dependencies..." -ForegroundColor Cyan
pip install -r requirements.txt --quiet

Write-Host "Step 3: Building executable..." -ForegroundColor Cyan
Write-Host "This may take a few minutes..." -ForegroundColor Yellow

pyinstaller build.spec --distpath ./Output --noconfirm

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "✓ Build Complete!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "`n"
    Write-Host "Executable created at:" -ForegroundColor Cyan
    Write-Host "  Output\Aurora Audio Studio\Aurora Audio Studio.exe" -ForegroundColor Yellow
    Write-Host "`n"
    Write-Host "You can now run the application with:" -ForegroundColor Cyan
    Write-Host '  .\Output\"Aurora Audio Studio\"\\"Aurora Audio Studio.exe\"' -ForegroundColor Yellow
} else {
    Write-Host "`n" -ForegroundColor Red
    Write-Host "✗ Build failed!" -ForegroundColor Red
    exit 1
}
