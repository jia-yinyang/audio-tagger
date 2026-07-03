@echo off
cd /d "%~dp0"
set AURORA_ENV=web
python run.py --web
