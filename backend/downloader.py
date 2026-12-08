import yt_dlp
import os
import re
import ssl
import json
import urllib.request
import urllib.parse
import tempfile
import static_ffmpeg
from .audio_processor import AudioProcessor

class AudioDownloader:
    @staticmethod
    def _create_ssl_context():
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        return ctx

    @classmethod
    def expand_audiomack_inputs(cls, urls):
        """
        Takes a list of Audiomack URLs/queries.
        If an input is an Audiomack Album or Playlist URL (/album/ or /playlist/),
        fetches the page HTML and expands it into all contained song track URLs.
        Returns a flattened list of song track URLs/queries.
        """
        ctx = cls._create_ssl_context()
        expanded_urls = []
        
        for input_item in urls:
            item_str = input_item.strip()
            if not item_str:
                continue
                
            if "audiomack.com" in item_str and ("/album/" in item_str or "/playlist/" in item_str):
                try:
                    req = urllib.request.Request(item_str, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
                    html = urllib.request.urlopen(req, context=ctx, timeout=10).read().decode('utf-8', errors='ignore')
                    
                    track_links = re.findall(r'href="(/[^/]+/song/[^"]+)"', html)
                    seen = set()
                    ordered_tracks = []
                    for t in track_links:
                        if t not in seen and not t.startswith('/popular') and not t.startswith('/trending'):
                            seen.add(t)
                            ordered_tracks.append("https://audiomack.com" + t)
                            
                    if ordered_tracks:
                        expanded_urls.extend(ordered_tracks)
                    else:
                        expanded_urls.append(item_str)
                except Exception as e:
                    print(f"[Audiomack] Album/playlist expansion notice: {e}")
                    expanded_urls.append(item_str)
            else:
                expanded_urls.append(item_str)
                
        return expanded_urls

    @classmethod
    def parse_audiomack_info(cls, url_or_query):
        """
        Parses metadata from an Audiomack URL or search query.
        Returns a dict with title, artist, album, cover_url, cover_path, search_query, display_title.
        """
        query_str = url_or_query.strip()
        title = ""
        artist = ""
        album = ""
        cover_url = ""
        ctx = cls._create_ssl_context()
        
        if "audiomack.com" in query_str:
            # 1. Try oEmbed endpoint for quick structured metadata
            try:
                oembed_url = f"https://audiomack.com/oembed?url={urllib.parse.quote(query_str)}"
                req = urllib.request.Request(oembed_url, headers={'User-Agent': 'Mozilla/5.0'})
                res = urllib.request.urlopen(req, context=ctx, timeout=8)
                data = json.loads(res.read().decode('utf-8'))
                
                title = data.get('title', '')
                artist = data.get('author_name', '')
                album = data.get('album', '')
                cover_url = data.get('thumbnail_url', '')
            except Exception as e:
                print(f"[Audiomack] oEmbed notice: {e}")
                
            # 2. Fallback to webpage HTML schema.org / OpenGraph metadata
            if not title or not artist:
                try:
                    req = urllib.request.Request(query_str, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
                    html = urllib.request.urlopen(req, context=ctx, timeout=10).read().decode('utf-8', errors='ignore')
                    
                    schema_match = re.search(r'\{"@context":"https://schema\.org","@type":"MusicRecording".*?\}', html)
                    if schema_match:
                        sdata = json.loads(schema_match.group(0))
                        title = title or sdata.get('name', '')
                        by_artist = sdata.get('byArtist', {})
                        if isinstance(by_artist, dict):
                            artist = artist or by_artist.get('name', '')
                        cover_url = cover_url or sdata.get('image', '')
                        
                    if not title:
                        og_title = re.search(r'<meta [^>]*property="og:title" [^>]*content="([^"]+)"', html)
                        if og_title:
                            clean_t = og_title.group(1).replace(": Listen on Audiomack", "")
                            if " by " in clean_t:
                                parts = clean_t.split(" by ")
                                title = parts[0].strip()
                                artist = parts[1].strip()
                            else:
                                title = clean_t
                except Exception as e:
                    print(f"[Audiomack] HTML scrape notice: {e}")
                    
        cover_path = ""
        if cover_url:
            try:
                img_req = urllib.request.Request(cover_url, headers={'User-Agent': 'Mozilla/5.0'})
                img_data = urllib.request.urlopen(img_req, context=ctx, timeout=10).read()
                temp_cover = tempfile.NamedTemporaryFile(delete=False, suffix=".jpg")
                temp_cover.write(img_data)
                temp_cover.close()
                cover_path = temp_cover.name
            except Exception as e:
                print(f"[Audiomack] Cover download notice: {e}")
                
        display_title = f"{artist} - {title}" if (artist and title) else (title or query_str)
        search_query = f"{artist} - {title}" if (artist and title) else (title or query_str)
        
        return {
            "title": title or query_str,
            "artist": artist,
            "album": album or title,
            "cover_url": cover_url,
            "cover_path": cover_path,
            "search_query": search_query,
            "display_title": display_title
        }

    @staticmethod
    def download_urls(urls, target_format, output_dir, bitrate="", reduce_volume=False, is_audiomack=False, progress_callback=None):
        os.environ.setdefault("NODE_OPTIONS", "--max-old-space-size=256")
        static_ffmpeg.add_paths()
        
        quality = bitrate.replace('k', '') if bitrate else '192'
        raw_inputs = [u.strip() for u in urls if u and u.strip()]
        
        # Expand album and playlist links into individual track URLs if Audiomack mode
        if is_audiomack or any("audiomack.com" in u for u in raw_inputs):
            valid_urls = AudioDownloader.expand_audiomack_inputs(raw_inputs)
        else:
            valid_urls = raw_inputs
            
        total_urls = len(valid_urls)
        
        current_idx = [0]
        current_url = [""]
        current_display = [""]
        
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
                    "url": current_display[0],
                    "stage": "downloading",
                    "title": filename or current_display[0],
                    "percent": pct
                })
            elif d.get('status') == 'finished':
                progress_callback({
                    "index": current_idx[0],
                    "total": total_urls,
                    "url": current_display[0],
                    "stage": "converting",
                    "title": current_display[0],
                    "percent": 100
                })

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
                
                is_amk = is_audiomack or ("audiomack.com" in url)
                amk_meta = None
                download_target = url
                
                if is_amk:
                    if progress_callback:
                        progress_callback({
                            "index": idx,
                            "total": total_urls,
                            "url": url,
                            "stage": "downloading",
                            "title": f"Parsing Audiomack track {idx} of {total_urls}...",
                            "percent": 0
                        })
                    amk_meta = AudioDownloader.parse_audiomack_info(url)
                    query = amk_meta.get("search_query", url)
                    download_target = f"ytsearch1:{query} audio"
                    
                display_name = amk_meta.get("display_title") if amk_meta else url
                current_display[0] = display_name
                
                if progress_callback:
                    progress_callback({
                        "index": idx,
                        "total": total_urls,
                        "url": url,
                        "stage": "downloading",
                        "title": display_name,
                        "percent": 0
                    })
                
                try:
                    before_files = set(os.listdir(output_dir))
                    info_dict = ydl.extract_info(download_target, download=True)
                    after_files = set(os.listdir(output_dir))
                    new_files = list(after_files - before_files)
                    
                    title = info_dict.get('title', display_name) if info_dict else display_name
                    
                    downloaded_file = None
                    if new_files:
                        for nf in new_files:
                            fp = os.path.join(output_dir, nf)
                            if os.path.isfile(fp) and not nf.endswith('.tmp'):
                                downloaded_file = fp
                                break
                    if not downloaded_file:
                        for fname in os.listdir(output_dir):
                            fp = os.path.join(output_dir, fname)
                            if os.path.isfile(fp) and not fname.endswith('.tmp'):
                                downloaded_file = fp

                    if is_amk and amk_meta and downloaded_file and os.path.exists(downloaded_file):
                        tags_to_apply = {
                            "title": amk_meta.get("title") or title,
                            "artist": amk_meta.get("artist", ""),
                            "album": amk_meta.get("album", ""),
                            "track": str(idx) if total_urls > 1 else ""
                        }
                        cover_path = amk_meta.get("cover_path")
                        AudioProcessor.apply_tags(downloaded_file, tags_to_apply, cover_path)
                        
                        if cover_path and os.path.exists(cover_path):
                            try:
                                os.remove(cover_path)
                            except Exception:
                                pass
                                
                    results.append({"url": url, "status": "success", "title": amk_meta.get("title") if amk_meta else title})
                    
                    if progress_callback:
                        progress_callback({
                            "index": idx,
                            "total": total_urls,
                            "url": url,
                            "stage": "completed",
                            "title": amk_meta.get("title") if amk_meta else title,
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
