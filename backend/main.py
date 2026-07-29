from fastapi import FastAPI, UploadFile, File, Form, BackgroundTasks
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
import shutil
import tempfile
import subprocess
import sys
import zipfile
import time
from .audio_processor import AudioProcessor

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TEMP_DIR = os.path.join(tempfile.gettempdir(), "audio_tagger_temp")
os.makedirs(TEMP_DIR, exist_ok=True)

ENV_MODE = os.environ.get("AURORA_ENV", "desktop")
if "--web" in sys.argv:
    ENV_MODE = "web"
elif "--desktop" in sys.argv:
    ENV_MODE = "desktop"

class SongData(BaseModel):
    path: str
    title: str
    track: str
    custom_filename: str = ""
    album: str = ""
    artist: str = ""
    year: str = ""
    cover_path: str = ""
    genre: str = ""
    comment: str = ""
    album_artist: str = ""
    composer: str = ""
    discnumber: str = ""

class ProcessRequest(BaseModel):
    songs: List[SongData]
    bulk_album: str
    bulk_artist: str
    bulk_year: str
    target_format: str
    cover_path: Optional[str] = None
    output_name: str = ""
    output_method: str = "zip"
    bitrate: str = ""
    noise_equalizer: bool = False
    bulk_genre: str = ""
    bulk_comment: str = ""
    bulk_album_artist: str = ""
    bulk_composer: str = ""
    bulk_discnumber: str = ""

@app.get("/api/select-files")
def select_files():
    # Use python subprocess to open tkinter dialog safely
    py_script = '''
import tkinter as tk
from tkinter import filedialog
import sys
root = tk.Tk()
root.withdraw()
root.attributes('-topmost', True)
files = filedialog.askopenfilenames(
    title="Select Audio Files",
    filetypes=[("Audio Files", "*.mp3 *.flac *.wav *.m4a"), ("All Files", "*.*")]
)
for f in files:
    print(f)
'''
    try:
        # Use sys.executable to ensure we use the same python interpreter
        result = subprocess.run([sys.executable, "-c", py_script], capture_output=True, text=True)
        file_paths = [f.strip() for f in result.stdout.split('\n') if f.strip()]
        
        songs_data = []
        for path in file_paths:
            metadata = AudioProcessor.get_metadata(path)
            songs_data.append(metadata)
            
        return {"songs": songs_data}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@app.post("/api/upload-files")
async def upload_files(files: List[UploadFile] = File(...)):
    try:
        songs_data = []
        for file in files:
            file_path = os.path.join(TEMP_DIR, file.filename)
            # Save the file
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            # Extract metadata
            metadata = AudioProcessor.get_metadata(file_path)
            songs_data.append(metadata)
            
        return {"songs": songs_data}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@app.post("/api/upload-cover")
async def upload_cover(file: UploadFile = File(...)):
    try:
        file_path = os.path.join(TEMP_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return {"cover_path": file_path}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@app.get("/api/cover/{path:path}")
def get_cover_image(path: str):
    if os.path.exists(path):
        return FileResponse(path)
    temp_path = os.path.join(TEMP_DIR, os.path.basename(path))
    if os.path.exists(temp_path):
        return FileResponse(temp_path)
    return JSONResponse(status_code=404, content={"error": "File not found"})

@app.post("/api/process")
def process_audio(request: ProcessRequest):
    try:
        if not request.songs:
            return {"status": "error", "message": "No songs provided"}
            
        output_dir = tempfile.mkdtemp(prefix="aurora_output_")
        
        results = []
        errors = []
        
        for song in request.songs:
            try:
                original_path = song.path
                filename = os.path.basename(original_path)
                name, ext = os.path.splitext(filename)
                ext = ext.replace(".", "").lower()
                
                new_format = request.target_format if request.target_format else ext
                
                # Determine new filename — preserve special characters including periods
                final_name = song.custom_filename.strip() if song.custom_filename else ""
                if not final_name:
                    final_name = name
                
                # Only strip the target format extension if the name ends with it
                # This preserves periods and special chars in filenames like "Dr. Dre" or "Track$[v2]"
                format_suffix = f".{new_format}"
                if final_name.lower().endswith(format_suffix):
                    new_filename = final_name
                    # Only strip the known format extension for the title tag
                    final_name = final_name[:len(final_name) - len(format_suffix)]
                else:
                    new_filename = f"{final_name}{format_suffix}"
                    
                new_path = os.path.join(output_dir, new_filename)
                
                # Convert or Copy (re-encode if format changes, bitrate set, or noise equalizer volume reduction enabled)
                if new_format != ext or request.bitrate or request.noise_equalizer:
                    success = AudioProcessor.convert_audio(
                        original_path, 
                        new_path, 
                        bitrate=request.bitrate, 
                        reduce_volume=request.noise_equalizer
                    )
                    if not success:
                        errors.append(f"Failed to convert: {filename}")
                        continue
                else:
                    shutil.copy2(original_path, new_path)
                    
                # Prepare tags — title prefers: individual song title > custom_filename stem > original filename stem
                resolved_title = song.title.strip() if song.title.strip() else final_name
                tags_to_apply = {
                    "title": resolved_title,
                    "track": song.track,
                    "album": song.album if song.album.strip() else request.bulk_album,
                    "artist": song.artist if song.artist.strip() else request.bulk_artist,
                    "year": song.year if song.year.strip() else request.bulk_year,
                    "genre": song.genre if song.genre.strip() else request.bulk_genre,
                    "comment": song.comment if song.comment.strip() else request.bulk_comment,
                    "album_artist": song.album_artist if song.album_artist.strip() else request.bulk_album_artist,
                    "composer": song.composer if song.composer.strip() else request.bulk_composer,
                    "discnumber": song.discnumber if song.discnumber.strip() else request.bulk_discnumber
                }
                
                # Use per-song cover if set, otherwise fall back to bulk cover
                effective_cover = song.cover_path.strip() if song.cover_path and song.cover_path.strip() else request.cover_path
                AudioProcessor.apply_tags(new_path, tags_to_apply, effective_cover)
                results.append(new_path)
                
            except Exception as e:
                errors.append(f"Error processing {song.path}: {str(e)}")
                
        if errors:
            with open(os.path.join(output_dir, "_errors.txt"), "w", encoding="utf-8") as f:
                f.write("\n".join(errors))
                
        output_name = request.output_name.strip()
        if not output_name:
            output_name = "Aurora_Processed_Files"
            
        if request.output_method == "folder":
            # Save to local folder directly
            if "output" in output_name.lower():
                final_out_dir = os.path.join(os.path.dirname(__file__), "..", "Output", output_name)
                msg = f"Saved to Output/{output_name}"
            else:
                downloads_dir = os.path.join(os.path.expanduser("~"), "Downloads")
                final_out_dir = os.path.join(downloads_dir, output_name)
                msg = f"Saved to Downloads/{output_name}"
                
            os.makedirs(final_out_dir, exist_ok=True)
            for file in os.listdir(output_dir):
                shutil.move(os.path.join(output_dir, file), os.path.join(final_out_dir, file))
            return JSONResponse({"status": "success", "message": msg})
            
        else:
            # Create ZIP file
            zip_filename = f"{output_name}.zip"
            zip_path = os.path.join(TEMP_DIR, zip_filename)
            
            with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
                for root, _, files in os.walk(output_dir):
                    for file in files:
                        file_path = os.path.join(root, file)
                        arcname = os.path.relpath(file_path, output_dir)
                        zipf.write(file_path, arcname)
                        
            return FileResponse(path=zip_path, filename=zip_filename, media_type="application/zip")
            
    except Exception as e:
        import traceback
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"message": f"Server crash: {str(e)}"})

class ProcessUrlRequest(BaseModel):
    urls: List[str]
    target_format: str
    output_name: str = ""
    output_method: str = "zip"
    bitrate: str = ""
    noise_equalizer: bool = False
    task_id: str = ""

from .downloader import AudioDownloader

DOWNLOAD_TASKS = {}

@app.get("/api/download-progress/{task_id}")
def get_download_progress(task_id: str):
    task = DOWNLOAD_TASKS.get(task_id)
    if not task:
        return {"status": "not_found"}
    return task

@app.post("/api/download-urls")
def download_urls(request: ProcessUrlRequest):
    try:
        if not request.urls:
            return {"status": "error", "message": "No URLs provided"}
            
        output_dir = tempfile.mkdtemp(prefix="aurora_web_dl_")
        fmt = request.target_format if request.target_format else 'mp3'
        
        valid_urls = [u.strip() for u in request.urls if u and u.strip()]
        
        task_id = request.task_id
        if task_id:
            file_states = [{"url": u, "title": u, "status": "pending", "percent": 0} for u in valid_urls]
            DOWNLOAD_TASKS[task_id] = {
                "status": "processing",
                "total": len(valid_urls),
                "current_index": 1,
                "current_url": valid_urls[0] if valid_urls else "",
                "current_title": valid_urls[0] if valid_urls else "",
                "stage": "starting",
                "percent": 0,
                "file_states": file_states
            }

        def progress_cb(data):
            if not task_id or task_id not in DOWNLOAD_TASKS:
                return
            t = DOWNLOAD_TASKS[task_id]
            idx = data.get("index", 1)
            t["current_index"] = idx
            t["total"] = data.get("total", len(valid_urls))
            t["current_url"] = data.get("url", "")
            t["stage"] = data.get("stage", "downloading")
            
            if data.get("title") and data.get("title") != data.get("url"):
                t["current_title"] = data.get("title")
            elif not t.get("current_title"):
                t["current_title"] = data.get("url", "")
                
            if "percent" in data:
                t["percent"] = data["percent"]
                
            # Update file_states array for detailed breakdown
            if 1 <= idx <= len(t["file_states"]):
                f_state = t["file_states"][idx - 1]
                f_state["status"] = data.get("stage", "downloading")
                if data.get("title"):
                    f_state["title"] = data.get("title")
                if "percent" in data:
                    f_state["percent"] = data["percent"]
                if "error" in data:
                    f_state["error"] = data["error"]

        results, errors = AudioDownloader.download_urls(
            request.urls, fmt, output_dir, request.bitrate,
            reduce_volume=request.noise_equalizer,
            progress_callback=progress_cb if task_id else None
        )
        
        if task_id and task_id in DOWNLOAD_TASKS:
            DOWNLOAD_TASKS[task_id]["stage"] = "packaging"
            DOWNLOAD_TASKS[task_id]["percent"] = 100
        
        if errors:
            with open(os.path.join(output_dir, "_errors.txt"), "w", encoding="utf-8") as f:
                f.write("\n".join(errors))
                
        output_name = request.output_name.strip()
        if not output_name:
            output_name = "Aurora_Web_Downloads"
            
        if request.output_method == "folder":
            if "output" in output_name.lower():
                final_out_dir = os.path.join(os.path.dirname(__file__), "..", "Output", output_name)
                msg = f"Saved to Output/{output_name}"
            else:
                downloads_dir = os.path.join(os.path.expanduser("~"), "Downloads")
                final_out_dir = os.path.join(downloads_dir, output_name)
                msg = f"Saved to Downloads/{output_name}"
                
            os.makedirs(final_out_dir, exist_ok=True)
            for file in os.listdir(output_dir):
                shutil.move(os.path.join(output_dir, file), os.path.join(final_out_dir, file))
            if task_id and task_id in DOWNLOAD_TASKS:
                DOWNLOAD_TASKS[task_id]["stage"] = "completed"
                DOWNLOAD_TASKS[task_id]["status"] = "completed"
            return JSONResponse({"status": "success", "message": msg})
            
        else:
            zip_filename = f"{output_name}.zip"
            zip_path = os.path.join(TEMP_DIR, zip_filename)
            
            with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
                for root, _, files in os.walk(output_dir):
                    for file in files:
                        file_path = os.path.join(root, file)
                        arcname = os.path.relpath(file_path, output_dir)
                        zipf.write(file_path, arcname)
                        
            if task_id and task_id in DOWNLOAD_TASKS:
                DOWNLOAD_TASKS[task_id]["stage"] = "completed"
                DOWNLOAD_TASKS[task_id]["status"] = "completed"
            return FileResponse(path=zip_path, filename=zip_filename, media_type="application/zip")
            
    except Exception as e:
        import traceback
        traceback.print_exc()
        if request.task_id and request.task_id in DOWNLOAD_TASKS:
            DOWNLOAD_TASKS[request.task_id]["status"] = "error"
            DOWNLOAD_TASKS[request.task_id]["stage"] = "failed"
        return JSONResponse(status_code=500, content={"message": f"Server crash: {str(e)}"})

@app.get("/api/status")
def get_status():
    return {"status": "online", "environment": ENV_MODE}

# Mount frontend
import pathlib
frontend_path = os.path.join(pathlib.Path(__file__).parent.parent, "frontend")
os.makedirs(frontend_path, exist_ok=True)
app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")
