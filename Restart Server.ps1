# Aurora Audio Studio - Kill & Restart Server
# Run this to kill the existing server on port 8000 and restart it.

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Aurora Audio Studio - Server Restart  " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# --- Step 1: Kill anything on port 8000 ---
Write-Host ">> Checking for processes on port 8000..." -ForegroundColor Yellow

$connections = netstat -ano | Select-String ":8000 "
if ($connections) {
    $pids = $connections | ForEach-Object {
        ($_ -split '\s+')[-1]
    } | Sort-Object -Unique

    foreach ($procId in $pids) {
        if ($procId -match '^\d+$' -and $procId -ne '0') {
            try {
                $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
                if ($proc) {
                    Write-Host "   Killing PID $procId ($($proc.ProcessName))..." -ForegroundColor Red
                    Stop-Process -Id $procId -Force
                }
            } catch {
                Write-Host "   Could not kill PID $procId" -ForegroundColor DarkRed
            }
        }
    }
    Write-Host "   Port 8000 cleared." -ForegroundColor Green
} else {
    Write-Host "   Port 8000 is already free." -ForegroundColor Green
}

# Also kill any lingering python processes running our app
$appProcs = Get-Process -Name "python" -ErrorAction SilentlyContinue | Where-Object {
    try {
        $cmdline = (Get-WmiObject Win32_Process -Filter "ProcessId=$($_.Id)").CommandLine
        $cmdline -like "*run.py*" -or $cmdline -like "*uvicorn*" -or $cmdline -like "*audio_tagger*"
    } catch { $false }
}

if ($appProcs) {
    foreach ($p in $appProcs) {
        Write-Host "   Killing leftover app process PID $($p.Id)..." -ForegroundColor Red
        Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
    }
}

Start-Sleep -Milliseconds 600

# --- Step 2: Start the server ---
Write-Host ""
Write-Host ">> Starting Aurora Audio Studio server..." -ForegroundColor Yellow

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

$mode = "--web"
if ($args -contains "--desktop") { $mode = "--desktop" }

Write-Host "   Mode: $mode" -ForegroundColor DarkCyan
Write-Host "   Directory: $scriptDir" -ForegroundColor DarkCyan
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$scriptDir'; python run.py $mode"

Write-Host ">> Server launching! Open http://127.0.0.1:8000 in your browser." -ForegroundColor Green
Write-Host "   (If the tab shows an error, wait 3-5 seconds and refresh.)" -ForegroundColor DarkGray
Write-Host ""
Write-Host "   Tip: Use --desktop flag for the standalone window:" -ForegroundColor DarkGray
Write-Host "        .\`"Restart Server.ps1`" --desktop" -ForegroundColor DarkGray
Write-Host ""
