import yt_dlp
import os
import static_ffmpeg

class AudioDownloader:
    @staticmethod
    def download_urls(urls, target_format, output_dir, bitrate="", reduce_volume=False, progress_callback=None):
        # Ensure ffmpeg is available
        static_ffmpeg.add_paths()
        
        # Parse bitrate (default to 192 if empty)
        quality = bitrate.replace('k', '') if bitrate else '192'
        
        valid_urls = [u.strip() for u in urls if u and u.strip()]
        total_urls = len(valid_urls)
        
        current_idx = [0]
        current_url = [""]
        
        def yt_progress_hook(d):
            if not progress_callback:
                return
            if d.get('status') == 'downloading':
                filename = os.path.basename(d.get('filename', ''))
                downloaded = d.get('downloaded_bytes', 0)
                total_b = d.get('total_bytes') or d.get('total_bytes_estimate') or 0
                pct = int(downloaded / total_b * 100) if total_b > 0 else 0
                progress_callback({
                    "index": current_idx[0],
                    "total": total_urls,
                    "url": current_url[0],
                    "stage": "downloading",
                    "title": filename or current_url[0],
                    "percent": pct
                })
            elif d.get('status') == 'finished':
                progress_callback({
                    "index": current_idx[0],
                    "total": total_urls,
                    "url": current_url[0],
                    "stage": "converting",
                    "title": current_url[0],
                    "percent": 100
                })

        # Configure yt-dlp to extract audio and convert
        ydl_opts = {
            'format': 'bestaudio/best',
            'outtmpl': os.path.join(output_dir, '%(title)s.%(ext)s'),
            'postprocessors': [{
                'key': 'FFmpegExtractAudio',
                'preferredcodec': target_format,
                'preferredquality': quality,
            }],
            'quiet': True,
            'no_warnings': True,
            'progress_hooks': [yt_progress_hook] if progress_callback else []
        }
        
        if reduce_volume:
            ydl_opts['postprocessor_args'] = {
                'FFmpegExtractAudio': ['-filter:a', 'volume=0.75']
            }
        
        results = []
        errors = []
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            for idx, url in enumerate(valid_urls, start=1):
                current_idx[0] = idx
                current_url[0] = url
                
                if progress_callback:
                    progress_callback({
                        "index": idx,
                        "total": total_urls,
                        "url": url,
                        "stage": "downloading",
                        "title": url,
                        "percent": 0
                    })
                
                try:
                    info_dict = ydl.extract_info(url, download=True)
                    title = info_dict.get('title', 'Unknown Title') if info_dict else 'Unknown Title'
                    results.append({"url": url, "status": "success", "title": title})
                    if progress_callback:
                        progress_callback({
                            "index": idx,
                            "total": total_urls,
                            "url": url,
                            "stage": "completed",
                            "title": title,
                            "percent": 100
                        })
                except Exception as e:
                    err_msg = f"Failed to download {url}: {str(e)}"
                    errors.append(err_msg)
                    if progress_callback:
                        progress_callback({
                            "index": idx,
                            "total": total_urls,
                            "url": url,
                            "stage": "failed",
                            "title": url,
                            "error": str(e),
                            "percent": 100
                        })
                    
        return results, errors
