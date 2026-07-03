@echo off
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -File "Restart Server.ps1" %*
