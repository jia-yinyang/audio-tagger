# Aurora Audio Studio - Executable Guide

## Overview
Aurora Audio Studio has been converted into a standalone Windows executable that runs on localhost and automatically opens in your web browser.

## Quick Start (Easiest Method)

**Simply double-click: `Setup and Run.bat`**

This will:
1. Check if Python is installed
2. Install required dependencies (on first run)
3. Build the executable (on first run)
4. Start the application automatically

The app will open in your browser at `http://127.0.0.1:8000`

## Alternative Methods

### Method 1: Build Once, Then Run Anytime
1. Double-click **`build.bat`** - builds the executable once (may take 5-10 minutes)
2. After that, you can simply double-click **`run.bat`** anytime to launch the app

### Method 2: Command Line
Open PowerShell in this folder and run:
```powershell
# First time setup:
python -m pip install pyinstaller
pip install -r requirements.txt
pyinstaller build.spec --distpath ./Output

# Then to run:
.\Output\"Aurora Audio Studio"\"Aurora Audio Studio.exe"
```

## System Requirements

- **Windows 7 or newer**
- **Python 3.7+** (if building from source)
  - Download from: https://www.python.org/downloads/
  - Make sure to check "Add Python to PATH" during installation
- **Internet connection** (for initial dependency download)

## File Structure

```
scratch/
├── Setup and Run.bat         ← Start here! (easiest)
├── run.bat                   ← Quick launch (after first build)
├── build.bat                 ← Manual build option
├── run_app.py               ← Main Python app entry point
├── requirements.txt         ← Python dependencies
├── build.spec              ← PyInstaller configuration
├── frontend/               ← Web interface (HTML/CSS/JS)
├── backend/                ← FastAPI server code
└── Output/                 ← Built executable location
    └── Aurora Audio Studio/
        └── Aurora Audio Studio.exe
```

## What Happens When You Run

1. The application starts a local FastAPI server
2. Your default web browser automatically opens to `http://127.0.0.1:8000`
3. You can use Aurora Audio Studio normally
4. To stop the app, close the console window or press `Ctrl+C`

## Features Included

✓ Full FastAPI backend  
✓ Complete web frontend with all styling  
✓ Audio processing capabilities  
✓ File upload/download  
✓ All external libraries (yt-dlp, ffmpeg, etc.)  
✓ Automatic browser launch  
✓ Dependency auto-installation  

## Troubleshooting

### "Python is not installed"
- Install Python from: https://www.python.org/downloads/
- Important: Check the box for "Add Python to PATH"
- Restart the batch file after installing Python

### "Build takes a long time"
- This is normal! PyInstaller bundles Python and all dependencies
- First build may take 5-15 minutes depending on your PC
- Subsequent runs using `run.bat` are instant

### "Port 8000 already in use"
- Close other applications using port 8000
- Or modify `run_app.py` line with `port=8000` to use a different port (e.g., `port=8001`)

### "Dependencies fail to install"
- Make sure you have internet connection
- Try running as Administrator: Right-click `Setup and Run.bat` → "Run as administrator"
- Check that Python is properly installed by running: `python --version` in command prompt

### Browser doesn't auto-open
- The application should still be running
- Manually open your browser and go to: `http://127.0.0.1:8000`

## Rebuilding After Changes

If you modify the Python code or `frontend` files:
1. Delete the `Output` folder
2. Re-run `build.bat` or `Setup and Run.bat`

## Distribution

To share the built application:
- The entire `Output/Aurora Audio Studio/` folder is self-contained
- You can zip it and send to others
- They just need to run the `.exe` file (no Python installation required!)

## For Developers

### Adding Dependencies
If you need to add new Python packages:
1. Add them to `requirements.txt`
2. Run `build.bat` again to rebuild with new dependencies

### Modifying the App
- **Frontend changes:** Edit files in `frontend/` folder
- **Backend changes:** Edit files in `backend/` folder
- **Entry point:** Edit `run_app.py`
- Rebuild by running `build.bat`

## Support

If you encounter issues:
1. Check the console window output for error messages
2. Make sure Python is in your PATH: `python --version`
3. Try running as Administrator
4. Delete `Output` folder and rebuild clean

---

**Aurora Audio Studio** is now ready to use as a standalone executable! 🚀
