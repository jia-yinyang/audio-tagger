import webbrowser
import threading
import time
import subprocess
import sys
import os

def install_dependencies():
    print("Checking for missing dependencies...")
    try:
        import fastapi
        import uvicorn
        import mutagen
        import static_ffmpeg
        import starlette
        import yt_dlp
        import webview
    except ImportError:
        print("Missing dependencies found. Installing now...")
        try:
            subprocess.check_call([
                sys.executable, "-m", "pip", "install", 
                "fastapi", "uvicorn", "mutagen", "python-multipart", 
                "static-ffmpeg", "yt-dlp", "pywebview"
            ])
            print("Dependencies installed successfully.")
        except Exception as e:
            print(f"Error installing dependencies: {e}")
            sys.exit(1)

if __name__ == "__main__":
    install_dependencies()
    # Now that they are installed, we can import them
    import uvicorn
    from backend.main import app
    
    url = "http://127.0.0.1:8000"
    print(f"Starting Aurora Audio Studio at {url}...")
    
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
    
    # Helper to block until the FastAPI server is online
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
            webbrowser.open(url)
            # Keep main thread alive since uvicorn is a daemon thread
            while True:
                time.sleep(1)

