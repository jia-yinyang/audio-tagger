import webbrowser
import threading
import time
import subprocess
import sys
import os
from pathlib import Path

def get_bundle_dir():
    """Get the directory where the app is bundled"""
    if getattr(sys, 'frozen', False):
        # Running as compiled executable
        return sys._MEIPASS
    else:
        # Running as normal Python script
        return os.path.dirname(os.path.abspath(__file__))

def open_browser():
    # Wait for the server to start
    time.sleep(2)
    webbrowser.open("http://127.0.0.1:8000")

def install_dependencies():
    print("Checking for required dependencies...")
    required_packages = {
        'fastapi': 'fastapi',
        'uvicorn': 'uvicorn',
        'mutagen': 'mutagen',
        'starlette': 'starlette',
        'yt_dlp': 'yt-dlp',
        'webview': 'pywebview',
    }
    
    missing_packages = []
    for import_name, pip_name in required_packages.items():
        try:
            __import__(import_name)
        except ImportError:
            missing_packages.append(pip_name)
    
    if missing_packages:
        print(f"Installing missing packages: {', '.join(missing_packages)}")
        try:
            subprocess.check_call([
                sys.executable, "-m", "pip", "install", 
                "--upgrade", "pip",
                *missing_packages
            ])
            print("Dependencies installed successfully!")
        except Exception as e:
            print(f"Error installing dependencies: {e}")
            input("Press Enter to exit...")
            sys.exit(1)
    else:
        print("All dependencies are installed.")

def main():
    try:
        # Avoid console stream writing exceptions when built in windowed mode (console=False)
        if getattr(sys, 'frozen', False) and sys.stdout is None:
            sys.stdout = open(os.devnull, 'w')
        if getattr(sys, 'frozen', False) and sys.stderr is None:
            sys.stderr = open(os.devnull, 'w')

        bundle_dir = get_bundle_dir()
        
        # Change to bundle directory to ensure relative paths work
        os.chdir(bundle_dir)
        
        print("Aurora Audio Studio - Starting...")
        print("=" * 50)
        
        install_dependencies()
        
        # Import FastAPI and uvicorn after dependencies are checked
        import uvicorn
        from backend.main import app
        
        url = "http://127.0.0.1:8000"
        print(f"\nStarting Aurora Audio Studio server...")
        print("=" * 50)
        
        # Start uvicorn server in a background thread
        def run_server():
            try:
                uvicorn.run(
                    app, 
                    host="127.0.0.1", 
                    port=8000, 
                    reload=False,
                    log_level="warning"
                )
            except Exception as e:
                print(f"Server error: {e}")

        server_thread = threading.Thread(target=run_server, daemon=True)
        server_thread.start()
        
        # Helper to block until the FastAPI server is online and serving
        def wait_for_server(url, timeout=5.0):
            import urllib.request
            start_time = time.time()
            while time.time() - start_time < timeout:
                try:
                    with urllib.request.urlopen(f"{url}/api/status", timeout=1.0) as response:
                        if response.status == 200:
                            return True
                except Exception:
                    pass
                time.sleep(0.1)
            return False

        # Wait for the backend server to spin up
        wait_for_server(url)
        
        # Check active run environment mode
        env_mode = os.environ.get("AURORA_ENV", "desktop")
        if "--web" in sys.argv:
            env_mode = "web"
        elif "--desktop" in sys.argv:
            env_mode = "desktop"

        if env_mode == "web":
            print("Running in Web Mode. Bypassing standalone window launcher...")
            print(f"Opening default web browser at {url}...")
            import webbrowser
            webbrowser.open(url)
            # Keep main thread alive since uvicorn is running as daemon
            while True:
                time.sleep(1)
        else:
            # Try opening standalone window (Desktop Mode)
            try:
                import webview
                
                print("Opening standalone desktop window...")
                webview.create_window(
                    title="Aurora Audio Studio",
                    url=url,
                    width=1280,
                    height=800,
                    min_size=(900, 650),
                    background_color="#0f172a"
                )
                webview.start()
            except Exception as gui_err:
                print(f"Failed to launch standalone GUI window: {gui_err}")
                print(f"Falling back to default web browser at {url}...")
                import webbrowser
                webbrowser.open(url)
                # Keep main thread alive since uvicorn is a daemon thread
                while True:
                    time.sleep(1)

    except Exception as e:
        print(f"\nError: {e}")
        import traceback
        traceback.print_exc()
        input("\nPress Enter to exit...")
        sys.exit(1)

if __name__ == "__main__":
    main()

