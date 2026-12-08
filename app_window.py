import ctypes
import sys
import webview


def main():
    url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000"
    if sys.platform == "win32":
        try:
            ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("Aurora.AudioStudio.AppWindow")
        except Exception:
            pass

    webview.create_window(
        title="Aurora Audio Studio",
        url=url,
        width=1240,
        height=840,
        min_size=(900, 620),
        background_color="#0E0E12",
    )
    webview.start()


if __name__ == "__main__":
    main()
