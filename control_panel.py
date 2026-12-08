import ctypes
import ctypes.wintypes as wt
import json
import os
import queue
import subprocess
import sys
import threading
import time
import tkinter as tk
from tkinter import scrolledtext
import urllib.request
import webbrowser

APP_DIR = os.path.dirname(os.path.abspath(__file__))
ICON_PATH = os.path.join(APP_DIR, "frontend", "aurora_tag.ico")
APP_WINDOW_SCRIPT = os.path.join(APP_DIR, "app_window.py")
SERVER_HOST = "127.0.0.1"
SERVER_PORT = 8000
SERVER_URL = f"http://{SERVER_HOST}:{SERVER_PORT}"
STATUS_URL = f"{SERVER_URL}/api/status"

CREATE_NO_WINDOW = 0x08000000 if sys.platform == "win32" else 0
STATUS_POLL_MS = 5000
MAX_LOG_LINES = 400

MEMORY_OPTIONS = ["256 MB", "512 MB", "768 MB", "1024 MB"]
IDLE_OPTIONS = [("Off", 0), ("10 min", 600), ("15 min", 900), ("30 min", 1800)]

# Theme palette matching Aurora Audio Studio
BG_CANVAS = "#0B0B0D"
BG_CARD = "#17171C"
BG_INPUT = "#1F1F26"
BG_INPUT_HOVER = "#272730"
BORDER_SUBTLE = "#2E2E3A"
TEXT_MAIN = "#F4F4F6"
TEXT_MUTED = "#A8A8B8"
PRIMARY = "#E5A03C"
PRIMARY_HOVER = "#D4902D"
PRIMARY_INK = "#0B0B0D"
SUCCESS = "#10B981"
WARNING = "#F59E0B"
DANGER = "#EF4444"
DANGER_BG = "#2A181D"


class WinJobLimiter:
    """Enforces OS-level process-tree memory limits and kill-on-close on Windows."""

    JOB_OBJECT_LIMIT_JOB_MEMORY = 0x00000800
    JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE = 0x00002000

    def __init__(self, limit_mb: int = 512, kill_on_close: bool = True):
        self.limit_mb = limit_mb
        self.kill_on_close = kill_on_close
        self.h_job = None
        self._kernel32 = None
        self._psapi = None

        if sys.platform != "win32":
            return

        try:
            k32 = ctypes.WinDLL("kernel32", use_last_error=True)
            ps = ctypes.WinDLL("psapi", use_last_error=True)

            k32.CreateJobObjectW.argtypes = [wt.LPVOID, wt.LPCWSTR]
            k32.CreateJobObjectW.restype = wt.HANDLE
            k32.SetInformationJobObject.argtypes = [wt.HANDLE, wt.INT, wt.LPVOID, wt.DWORD]
            k32.SetInformationJobObject.restype = wt.BOOL
            k32.QueryInformationJobObject.argtypes = [
                wt.HANDLE, wt.INT, wt.LPVOID, wt.DWORD, ctypes.POINTER(wt.DWORD)
            ]
            k32.QueryInformationJobObject.restype = wt.BOOL
            k32.AssignProcessToJobObject.argtypes = [wt.HANDLE, wt.HANDLE]
            k32.AssignProcessToJobObject.restype = wt.BOOL
            k32.OpenProcess.argtypes = [wt.DWORD, wt.BOOL, wt.DWORD]
            k32.OpenProcess.restype = wt.HANDLE
            k32.CloseHandle.argtypes = [wt.HANDLE]
            k32.CloseHandle.restype = wt.BOOL

            class PROCESS_MEMORY_COUNTERS(ctypes.Structure):
                _fields_ = [
                    ("cb", wt.DWORD),
                    ("PageFaultCount", wt.DWORD),
                    ("PeakWorkingSetSize", ctypes.c_size_t),
                    ("WorkingSetSize", ctypes.c_size_t),
                    ("QuotaPeakPagedPoolUsage", ctypes.c_size_t),
                    ("QuotaPagedPoolUsage", ctypes.c_size_t),
                    ("QuotaPeakNonPagedPoolUsage", ctypes.c_size_t),
                    ("QuotaNonPagedPoolUsage", ctypes.c_size_t),
                    ("PagefileUsage", ctypes.c_size_t),
                    ("PeakPagefileUsage", ctypes.c_size_t),
                ]

            ps.GetProcessMemoryInfo.argtypes = [
                wt.HANDLE, ctypes.POINTER(PROCESS_MEMORY_COUNTERS), wt.DWORD
            ]
            ps.GetProcessMemoryInfo.restype = wt.BOOL

            self._kernel32 = k32
            self._psapi = ps
            self._pmc_cls = PROCESS_MEMORY_COUNTERS
            self.h_job = k32.CreateJobObjectW(None, None)
            if self.h_job:
                self.update_limits(limit_mb, kill_on_close)
        except Exception:
            self.h_job = None

    def update_limits(self, limit_mb: int, kill_on_close: bool):
        self.limit_mb = limit_mb
        self.kill_on_close = kill_on_close
        if not self.h_job or not self._kernel32:
            return

        class JOBOBJECT_BASIC_LIMIT_INFORMATION(ctypes.Structure):
            _fields_ = [
                ("PerProcessUserTimeLimit", ctypes.c_int64),
                ("PerJobUserTimeLimit", ctypes.c_int64),
                ("LimitFlags", wt.DWORD),
                ("MinimumWorkingSetSize", ctypes.c_size_t),
                ("MaximumWorkingSetSize", ctypes.c_size_t),
                ("ActiveProcessLimit", wt.DWORD),
                ("Affinity", ctypes.c_size_t),
                ("PriorityClass", wt.DWORD),
                ("SchedulingClass", wt.DWORD),
            ]

        class IO_COUNTERS(ctypes.Structure):
            _fields_ = [
                (n, ctypes.c_uint64)
                for n in (
                    "ReadOperationCount",
                    "WriteOperationCount",
                    "OtherOperationCount",
                    "ReadTransferCount",
                    "WriteTransferCount",
                    "OtherTransferCount",
                )
            ]

        class JOBOBJECT_EXTENDED_LIMIT_INFORMATION(ctypes.Structure):
            _fields_ = [
                ("BasicLimitInformation", JOBOBJECT_BASIC_LIMIT_INFORMATION),
                ("IoInfo", IO_COUNTERS),
                ("ProcessMemoryLimit", ctypes.c_size_t),
                ("JobMemoryLimit", ctypes.c_size_t),
                ("PeakProcessMemoryUsed", ctypes.c_size_t),
                ("PeakJobMemoryUsed", ctypes.c_size_t),
            ]

        flags = self.JOB_OBJECT_LIMIT_JOB_MEMORY
        if kill_on_close:
            flags |= self.JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE

        info = JOBOBJECT_EXTENDED_LIMIT_INFORMATION()
        info.BasicLimitInformation.LimitFlags = flags
        info.JobMemoryLimit = int(limit_mb) * 1024 * 1024
        self._kernel32.SetInformationJobObject(self.h_job, 9, ctypes.byref(info), ctypes.sizeof(info))

    def assign(self, proc: subprocess.Popen) -> bool:
        if not self.h_job or not self._kernel32 or proc is None:
            return False
        try:
            return bool(self._kernel32.AssignProcessToJobObject(self.h_job, int(proc._handle)))
        except Exception:
            return False

    def get_total_rss_mb(self) -> float:
        if not self.h_job or not self._kernel32 or not self._psapi:
            return 0.0

        class PID_LIST(ctypes.Structure):
            _fields_ = [
                ("NumberOfAssignedProcesses", wt.DWORD),
                ("NumberOfProcessIdsInList", wt.DWORD),
                ("ProcessIdList", ctypes.c_size_t * 64),
            ]

        try:
            pids = PID_LIST()
            if not self._kernel32.QueryInformationJobObject(
                self.h_job, 3, ctypes.byref(pids), ctypes.sizeof(pids), None
            ):
                return 0.0
            total_bytes = 0
            count = min(int(pids.NumberOfProcessIdsInList), 64)
            for i in range(count):
                h_proc = self._kernel32.OpenProcess(0x0400 | 0x0010, False, int(pids.ProcessIdList[i]))
                if h_proc:
                    try:
                        pmc = self._pmc_cls()
                        pmc.cb = ctypes.sizeof(pmc)
                        if self._psapi.GetProcessMemoryInfo(h_proc, ctypes.byref(pmc), pmc.cb):
                            total_bytes += pmc.WorkingSetSize
                    finally:
                        self._kernel32.CloseHandle(h_proc)
            return total_bytes / (1024 * 1024)
        except Exception:
            return 0.0

    def close(self):
        if self.h_job and self._kernel32:
            try:
                self._kernel32.CloseHandle(self.h_job)
            except Exception:
                pass
            self.h_job = None


def fetch_server_status(timeout: float = 0.6) -> tuple[bool, dict | None]:
    try:
        with urllib.request.urlopen(STATUS_URL, timeout=timeout) as resp:
            if resp.status == 200:
                data = json.loads(resp.read().decode("utf-8"))
                return True, data if isinstance(data, dict) else None
    except Exception:
        pass
    return False, None


def get_pythonw_executable() -> str:
    exe = sys.executable
    if sys.platform == "win32":
        dir_name = os.path.dirname(exe)
        candidate = os.path.join(dir_name, "pythonw.exe")
        if os.path.exists(candidate):
            return candidate
    return exe


class AuroraControlPanel:
    def __init__(self, root: tk.Tk):
        self.root = root
        self.server_proc: subprocess.Popen | None = None
        self.log_queue: queue.Queue[str] = queue.Queue()
        self.is_starting = False
        self.pending_launch: str | None = None
        self._poll_after_id = None
        self._poll_inflight = False
        self._closing = False

        self.mem_var = tk.StringVar(value="512 MB")
        self.idle_var = tk.StringVar(value="15 min")
        self.bg_checks_var = tk.BooleanVar(value=True)
        self.stop_on_close_var = tk.BooleanVar(value=True)

        self.job_limiter = WinJobLimiter(limit_mb=512, kill_on_close=True)

        self._configure_window()
        self._build_ui()
        self._poll_logs()
        self.check_status_now()
        self._schedule_next_poll()

    def _configure_window(self):
        self.root.title("Aurora Audio Studio | Control Panel")
        self.root.geometry("540x520")
        self.root.minsize(500, 470)
        self.root.configure(bg=BG_CANVAS)
        self.root.protocol("WM_DELETE_WINDOW", self._on_close)

        if os.path.exists(ICON_PATH):
            try:
                self.root.iconbitmap(ICON_PATH)
            except Exception:
                pass

    def _make_button(self, parent, text, command, bg=BG_INPUT, hover_bg=BG_INPUT_HOVER, fg=TEXT_MAIN, border=BORDER_SUBTLE, padx=14, pady=8, font_size=9):
        btn = tk.Button(
            parent,
            text=text,
            command=command,
            bg=bg,
            fg=fg,
            activebackground=hover_bg,
            activeforeground=fg,
            disabledforeground="#64748B",
            font=("Segoe UI", font_size, "bold"),
            relief="flat",
            bd=0,
            highlightthickness=1,
            highlightbackground=border,
            highlightcolor=PRIMARY,
            padx=padx,
            pady=pady,
            cursor="hand2",
        )
        btn._base_bg = bg
        btn._hover_bg = hover_bg
        btn.bind("<Enter>", lambda _e: btn.configure(bg=btn._hover_bg) if btn["state"] != "disabled" else None)
        btn.bind("<Leave>", lambda _e: btn.configure(bg=btn._base_bg))
        return btn

    def _style_option_menu(self, widget: tk.OptionMenu):
        widget.configure(
            bg=BG_INPUT,
            fg=TEXT_MAIN,
            activebackground=BG_INPUT_HOVER,
            activeforeground=TEXT_MAIN,
            highlightthickness=1,
            highlightbackground=BORDER_SUBTLE,
            bd=0,
            relief="flat",
            font=("Segoe UI", 8, "bold"),
            cursor="hand2",
        )
        widget["menu"].configure(
            bg=BG_CARD,
            fg=TEXT_MAIN,
            activebackground=PRIMARY,
            activeforeground="#FFFFFF",
            bd=0,
            font=("Segoe UI", 8),
        )

    def _build_ui(self):
        outer = tk.Frame(self.root, bg=BG_CANVAS, padx=18, pady=14)
        outer.pack(fill="both", expand=True)

        # Header
        header = tk.Frame(outer, bg=BG_CANVAS)
        header.pack(fill="x", pady=(0, 10))

        title_col = tk.Frame(header, bg=BG_CANVAS)
        title_col.pack(side="left")

        tk.Label(
            title_col,
            text="Aurora Audio Studio",
            bg=BG_CANVAS,
            fg=TEXT_MAIN,
            font=("Segoe UI", 13, "bold"),
        ).pack(anchor="w")

        tk.Label(
            title_col,
            text=f"Server Control Panel  •  {SERVER_URL}",
            bg=BG_CANVAS,
            fg=TEXT_MUTED,
            font=("Segoe UI", 9),
        ).pack(anchor="w", pady=(1, 0))

        self.status_badge = tk.Label(
            header,
            text="● Checking...",
            bg=BG_CARD,
            fg=TEXT_MUTED,
            font=("Segoe UI", 9, "bold"),
            padx=10,
            pady=4,
            highlightthickness=1,
            highlightbackground=BORDER_SUBTLE,
        )
        self.status_badge.pack(side="right", anchor="center")

        # Server Controls Card
        server_card = tk.Frame(
            outer,
            bg=BG_CARD,
            padx=14,
            pady=10,
            highlightthickness=1,
            highlightbackground=BORDER_SUBTLE,
        )
        server_card.pack(fill="x", pady=(0, 9))

        tk.Label(
            server_card,
            text="SERVER",
            bg=BG_CARD,
            fg=TEXT_MUTED,
            font=("Segoe UI", 8, "bold"),
        ).pack(anchor="w", pady=(0, 7))

        server_btns = tk.Frame(server_card, bg=BG_CARD)
        server_btns.pack(fill="x")
        server_btns.columnconfigure(0, weight=1)
        server_btns.columnconfigure(1, weight=1)

        self.start_btn = self._make_button(
            server_btns,
            text="Start Server",
            command=self.start_server,
            bg=PRIMARY,
            hover_bg=PRIMARY_HOVER,
            fg=PRIMARY_INK,
            border=PRIMARY,
        )
        self.start_btn.grid(row=0, column=0, sticky="ew", padx=(0, 6))

        self.stop_btn = self._make_button(
            server_btns,
            text="Stop Server",
            command=self.stop_server,
            bg=DANGER_BG,
            hover_bg="#3B1D24",
            fg="#FCA5A5",
            border="#5B2630",
        )
        self.stop_btn.grid(row=0, column=1, sticky="ew", padx=(6, 0))

        # Launch Controls Card
        launch_card = tk.Frame(
            outer,
            bg=BG_CARD,
            padx=14,
            pady=10,
            highlightthickness=1,
            highlightbackground=BORDER_SUBTLE,
        )
        launch_card.pack(fill="x", pady=(0, 9))

        tk.Label(
            launch_card,
            text="OPEN INTERFACE",
            bg=BG_CARD,
            fg=TEXT_MUTED,
            font=("Segoe UI", 8, "bold"),
        ).pack(anchor="w", pady=(0, 7))

        launch_btns = tk.Frame(launch_card, bg=BG_CARD)
        launch_btns.pack(fill="x")
        launch_btns.columnconfigure(0, weight=1)
        launch_btns.columnconfigure(1, weight=1)

        self.browser_btn = self._make_button(
            launch_btns,
            text="Open in Browser",
            command=self.open_in_browser,
        )
        self.browser_btn.grid(row=0, column=0, sticky="ew", padx=(0, 6))

        self.app_btn = self._make_button(
            launch_btns,
            text="Open App Window",
            command=self.open_app_window,
        )
        self.app_btn.grid(row=0, column=1, sticky="ew", padx=(6, 0))

        # Resource Limits & Background Checks Card
        res_card = tk.Frame(
            outer,
            bg=BG_CARD,
            padx=14,
            pady=10,
            highlightthickness=1,
            highlightbackground=BORDER_SUBTLE,
        )
        res_card.pack(fill="x", pady=(0, 9))

        res_top = tk.Frame(res_card, bg=BG_CARD)
        res_top.pack(fill="x", pady=(0, 6))

        tk.Label(
            res_top,
            text="RESOURCE & CHECKS",
            bg=BG_CARD,
            fg=TEXT_MUTED,
            font=("Segoe UI", 8, "bold"),
        ).pack(side="left")

        self.ram_label = tk.Label(
            res_top,
            text="RAM: -- / 512 MB",
            bg=BG_CARD,
            fg=TEXT_MUTED,
            font=("Consolas", 9),
        )
        self.ram_label.pack(side="right")

        res_row1 = tk.Frame(res_card, bg=BG_CARD)
        res_row1.pack(fill="x", pady=(0, 6))
        res_row1.columnconfigure(0, weight=1)
        res_row1.columnconfigure(1, weight=1)

        mem_col = tk.Frame(res_row1, bg=BG_CARD)
        mem_col.grid(row=0, column=0, sticky="ew", padx=(0, 6))
        tk.Label(mem_col, text="Memory Limit", bg=BG_CARD, fg=TEXT_MUTED, font=("Segoe UI", 8)).pack(anchor="w", pady=(0, 2))
        mem_menu = tk.OptionMenu(mem_col, self.mem_var, *MEMORY_OPTIONS, command=self._on_limit_changed)
        self._style_option_menu(mem_menu)
        mem_menu.pack(fill="x")

        idle_col = tk.Frame(res_row1, bg=BG_CARD)
        idle_col.grid(row=0, column=1, sticky="ew", padx=(6, 0))
        tk.Label(idle_col, text="Idle Auto-Stop", bg=BG_CARD, fg=TEXT_MUTED, font=("Segoe UI", 8)).pack(anchor="w", pady=(0, 2))
        idle_menu = tk.OptionMenu(
            idle_col, self.idle_var, *[lbl for lbl, _ in IDLE_OPTIONS], command=self._on_idle_changed
        )
        self._style_option_menu(idle_menu)
        idle_menu.pack(fill="x")

        res_row2 = tk.Frame(res_card, bg=BG_CARD)
        res_row2.pack(fill="x")

        tk.Checkbutton(
            res_row2,
            text="Background checks (5s)",
            variable=self.bg_checks_var,
            command=self._on_bg_checks_toggle,
            bg=BG_CARD,
            fg=TEXT_MUTED,
            activebackground=BG_CARD,
            activeforeground=TEXT_MAIN,
            selectcolor=BG_CANVAS,
            font=("Segoe UI", 8),
            bd=0,
            highlightthickness=0,
            cursor="hand2",
        ).pack(side="left")

        tk.Checkbutton(
            res_row2,
            text="Stop on close",
            variable=self.stop_on_close_var,
            command=self._on_limit_changed,
            bg=BG_CARD,
            fg=TEXT_MUTED,
            activebackground=BG_CARD,
            activeforeground=TEXT_MAIN,
            selectcolor=BG_CANVAS,
            font=("Segoe UI", 8),
            bd=0,
            highlightthickness=0,
            cursor="hand2",
        ).pack(side="left", padx=(10, 0))

        self.check_now_btn = self._make_button(
            res_row2,
            text="Check Now",
            command=self.check_status_now,
            padx=10,
            pady=3,
            font_size=8,
        )
        self.check_now_btn.pack(side="right")

        # Server Output Log Card
        log_card = tk.Frame(
            outer,
            bg=BG_CARD,
            padx=12,
            pady=9,
            highlightthickness=1,
            highlightbackground=BORDER_SUBTLE,
        )
        log_card.pack(fill="both", expand=True)

        log_header = tk.Frame(log_card, bg=BG_CARD)
        log_header.pack(fill="x", pady=(0, 5))

        tk.Label(
            log_header,
            text="SERVER LOG",
            bg=BG_CARD,
            fg=TEXT_MUTED,
            font=("Segoe UI", 8, "bold"),
        ).pack(side="left")

        clear_btn = tk.Button(
            log_header,
            text="Clear",
            command=self._clear_log,
            bg=BG_CARD,
            fg=TEXT_MUTED,
            activebackground=BG_INPUT,
            activeforeground=TEXT_MAIN,
            font=("Segoe UI", 8),
            relief="flat",
            bd=0,
            cursor="hand2",
            padx=6,
            pady=1,
        )
        clear_btn.pack(side="right")

        self.log_box = scrolledtext.ScrolledText(
            log_card,
            height=5,
            bg=BG_CANVAS,
            fg=TEXT_MUTED,
            insertbackground=TEXT_MAIN,
            font=("Consolas", 9),
            relief="flat",
            bd=0,
            highlightthickness=1,
            highlightbackground=BORDER_SUBTLE,
            wrap="word",
            state="disabled",
        )
        self.log_box.pack(fill="both", expand=True)

    def _get_memory_limit_mb(self) -> int:
        try:
            return int(self.mem_var.get().split()[0])
        except Exception:
            return 512

    def _get_idle_timeout_sec(self) -> int:
        label = self.idle_var.get()
        for lbl, secs in IDLE_OPTIONS:
            if lbl == label:
                return secs
        return 900

    def _on_limit_changed(self, *_args):
        limit_mb = self._get_memory_limit_mb()
        kill_on_close = bool(self.stop_on_close_var.get())
        self.job_limiter.update_limits(limit_mb, kill_on_close)
        self.ram_label.configure(text=f"RAM: -- / {limit_mb} MB")
        self._append_log(f"[config] Memory limit set to {limit_mb} MB (stop on close: {kill_on_close}).")

    def _on_idle_changed(self, *_args):
        secs = self._get_idle_timeout_sec()
        msg = "disabled" if secs == 0 else f"{secs // 60} min"
        self._append_log(f"[config] Idle auto-stop set to {msg}.")

    def _on_bg_checks_toggle(self):
        if self.bg_checks_var.get():
            self._append_log("[checks] Background checks resumed (every 5s).")
            self.check_status_now()
            self._schedule_next_poll()
        else:
            if self._poll_after_id is not None:
                try:
                    self.root.after_cancel(self._poll_after_id)
                except Exception:
                    pass
                self._poll_after_id = None
            self._append_log("[checks] Background checks stopped. Click 'Check Now' to inspect manually.")

    def _append_log(self, msg: str):
        self.log_queue.put(msg)

    def _clear_log(self):
        self.log_box.configure(state="normal")
        self.log_box.delete("1.0", "end")
        self.log_box.configure(state="disabled")

    def _poll_logs(self):
        if self._closing:
            return
        flushed = False
        while not self.log_queue.empty():
            line = self.log_queue.get_nowait()
            if not flushed:
                self.log_box.configure(state="normal")
                flushed = True
            self.log_box.insert("end", line.rstrip() + "\n")
        if flushed:
            line_count = int(self.log_box.index("end-1c").split(".")[0])
            if line_count > MAX_LOG_LINES:
                self.log_box.delete("1.0", f"{line_count - MAX_LOG_LINES + 1}.0")
            self.log_box.see("end")
            self.log_box.configure(state="disabled")
        self.root.after(150, self._poll_logs)

    def _read_process_output(self, proc: subprocess.Popen):
        try:
            if proc.stdout:
                for raw_line in iter(proc.stdout.readline, ""):
                    if not raw_line:
                        break
                    self._append_log(raw_line)
        except Exception as e:
            self._append_log(f"[log reader error] {e}")
        finally:
            code = proc.poll()
            if code is not None:
                self._append_log(f"[server exited with code {code}]")

    def start_server(self):
        online, _ = fetch_server_status(timeout=0.4)
        if online:
            self._append_log("[info] Server is already running on port 8000.")
            self._update_status_ui(online=True)
            return

        if self.server_proc and self.server_proc.poll() is None:
            return

        limit_mb = self._get_memory_limit_mb()
        self.job_limiter.update_limits(limit_mb, bool(self.stop_on_close_var.get()))

        self.is_starting = True
        self._update_status_ui(online=False, starting=True)
        self._append_log(f"[info] Starting Aurora server at {SERVER_URL} (cap {limit_mb} MB)...")

        env = os.environ.copy()
        env["PYTHONUNBUFFERED"] = "1"
        env["AURORA_ENV"] = "desktop"
        env["NODE_OPTIONS"] = "--max-old-space-size=256"

        try:
            self.server_proc = subprocess.Popen(
                [
                    sys.executable,
                    "-m",
                    "uvicorn",
                    "backend.main:app",
                    "--host",
                    SERVER_HOST,
                    "--port",
                    str(SERVER_PORT),
                ],
                cwd=APP_DIR,
                env=env,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                creationflags=CREATE_NO_WINDOW,
            )
            self.job_limiter.assign(self.server_proc)
            threading.Thread(target=self._read_process_output, args=(self.server_proc,), daemon=True).start()
            threading.Thread(target=self._wait_for_startup, daemon=True).start()
        except Exception as e:
            self.is_starting = False
            self._append_log(f"[error] Failed to start server: {e}")
            self._update_status_ui(online=False)

    def _wait_for_startup(self):
        deadline = time.time() + 12.0
        while time.time() < deadline:
            if self.server_proc and self.server_proc.poll() is not None:
                break
            online, _ = fetch_server_status(timeout=0.5)
            if online:
                self.is_starting = False
                self._append_log(f"[ready] Server is online at {SERVER_URL}")
                launch = self.pending_launch
                self.pending_launch = None
                self.root.after(0, lambda: self._on_server_ready(launch))
                return
            time.sleep(0.25)

        self.is_starting = False
        self.pending_launch = None
        self._append_log("[error] Server did not respond in time.")
        self.root.after(0, lambda: self._update_status_ui(online=False))

    def _on_server_ready(self, launch: str | None):
        self._update_status_ui(online=True)
        if launch == "browser":
            webbrowser.open(SERVER_URL)
        elif launch == "app":
            self._spawn_app_window()

    def _terminate_server_tree(self):
        if self.server_proc and self.server_proc.poll() is None:
            pid = self.server_proc.pid
            try:
                self.server_proc.terminate()
                self.server_proc.wait(timeout=3)
            except Exception:
                if sys.platform == "win32":
                    try:
                        subprocess.run(
                            ["taskkill", "/PID", str(pid), "/T", "/F"],
                            creationflags=CREATE_NO_WINDOW,
                            stdout=subprocess.DEVNULL,
                            stderr=subprocess.DEVNULL,
                        )
                    except Exception:
                        pass
                else:
                    try:
                        self.server_proc.kill()
                    except Exception:
                        pass
        self.server_proc = None

    def stop_server(self):
        self.pending_launch = None
        self.is_starting = False
        if self.server_proc and self.server_proc.poll() is None:
            self._append_log("[info] Stopping server...")
            self._terminate_server_tree()
            self._append_log("[info] Server stopped.")
        else:
            self._append_log("[info] No managed server process to stop.")
        online, _ = fetch_server_status(timeout=0.3)
        self._update_status_ui(online=online)

    def open_in_browser(self):
        online, _ = fetch_server_status(timeout=0.4)
        if online:
            self._append_log(f"[open] Opening {SERVER_URL} in default browser...")
            webbrowser.open(SERVER_URL)
        else:
            self._append_log("[info] Server is stopped; starting server before opening browser...")
            self.pending_launch = "browser"
            self.start_server()

    def open_app_window(self):
        online, _ = fetch_server_status(timeout=0.4)
        if online:
            self._spawn_app_window()
        else:
            self._append_log("[info] Server is stopped; starting server before opening app window...")
            self.pending_launch = "app"
            self.start_server()

    def _spawn_app_window(self):
        self._append_log("[open] Launching Aurora App Window...")
        try:
            subprocess.Popen(
                [get_pythonw_executable(), APP_WINDOW_SCRIPT, SERVER_URL],
                cwd=APP_DIR,
                creationflags=CREATE_NO_WINDOW,
            )
        except Exception as e:
            self._append_log(f"[error] Failed to launch app window: {e}")

    def _update_status_ui(self, online: bool, starting: bool = False, rss_mb: float = 0.0):
        limit_mb = self._get_memory_limit_mb()
        if starting:
            self.status_badge.configure(text="● Starting...", fg=WARNING)
            self.start_btn.configure(state="disabled")
            self.stop_btn.configure(state="normal")
            self.ram_label.configure(text=f"RAM: -- / {limit_mb} MB", fg=TEXT_MUTED)
        elif online:
            self.status_badge.configure(text="● Running", fg=SUCCESS)
            self.start_btn.configure(state="disabled")
            managed = bool(self.server_proc and self.server_proc.poll() is None)
            self.stop_btn.configure(state="normal" if managed else "disabled")
            if rss_mb > 0:
                ratio = rss_mb / max(1, limit_mb)
                color = DANGER if ratio >= 0.9 else (WARNING if ratio >= 0.75 else SUCCESS)
                self.ram_label.configure(text=f"RAM: {rss_mb:.1f} / {limit_mb} MB", fg=color)
            else:
                self.ram_label.configure(text=f"RAM: -- / {limit_mb} MB", fg=TEXT_MUTED)
        else:
            self.status_badge.configure(text="● Stopped", fg=TEXT_MUTED)
            self.start_btn.configure(state="normal")
            self.stop_btn.configure(state="disabled")
            self.ram_label.configure(text=f"RAM: 0 / {limit_mb} MB", fg=TEXT_MUTED)

    def check_status_now(self):
        if self._poll_inflight or self._closing or self.is_starting:
            return
        self._poll_inflight = True

        def worker():
            online, status_data = fetch_server_status(timeout=0.45)
            rss_mb = 0.0
            if online:
                rss_mb = self.job_limiter.get_total_rss_mb()
                if rss_mb <= 0 and status_data:
                    rss_mb = float(status_data.get("memory_mb", 0.0) or 0.0)

            idle_limit = self._get_idle_timeout_sec()
            idle_now = float(status_data.get("idle_seconds", 0.0) or 0.0) if status_data else 0.0
            managed_alive = bool(self.server_proc and self.server_proc.poll() is None)
            should_auto_stop = online and managed_alive and idle_limit > 0 and idle_now >= idle_limit

            if not self._closing:
                self.root.after(0, lambda: self._apply_poll_result(online, rss_mb, should_auto_stop, idle_limit))

        threading.Thread(target=worker, daemon=True).start()

    def _apply_poll_result(self, online: bool, rss_mb: float, should_auto_stop: bool, idle_limit: int):
        self._poll_inflight = False
        if self._closing:
            return
        if should_auto_stop:
            self._append_log(f"[idle] Server idle for {idle_limit // 60}m. Stopping automatically to save RAM.")
            self.stop_server()
            return
        if not self.is_starting:
            self._update_status_ui(online=online, rss_mb=rss_mb)

    def _schedule_next_poll(self):
        if self._closing or not self.bg_checks_var.get():
            return
        if self._poll_after_id is not None:
            try:
                self.root.after_cancel(self._poll_after_id)
            except Exception:
                pass
        self._poll_after_id = self.root.after(STATUS_POLL_MS, self._on_poll_tick)

    def _on_poll_tick(self):
        self._poll_after_id = None
        if self._closing or not self.bg_checks_var.get():
            return
        self.check_status_now()
        self._schedule_next_poll()

    def _on_close(self):
        self._closing = True
        if self._poll_after_id is not None:
            try:
                self.root.after_cancel(self._poll_after_id)
            except Exception:
                pass
        if self.stop_on_close_var.get():
            self._terminate_server_tree()
        self.job_limiter.close()
        self.root.destroy()


def main():
    if sys.platform == "win32":
        try:
            ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("Aurora.AudioStudio.ControlPanel")
        except Exception:
            pass

    root = tk.Tk()
    AuroraControlPanel(root)
    root.mainloop()


if __name__ == "__main__":
    main()
