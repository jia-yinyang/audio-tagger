import yt_dlp
import os
import static_ffmpeg

class AudioDownloader:
    @staticmethod
    def download_urls(urls, target_format, output_dir, bitrate=""):
        # Ensure ffmpeg is available
        static_ffmpeg.add_paths()
        
        # Parse bitrate (default to 192 if empty)
        quality = bitrate.replace('k', '') if bitrate else '192'
        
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
            'no_warnings': True
        }
        
        results = []
        errors = []
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            for url in urls:
                url = url.strip()
                if not url:
                    continue
                try:
                    info_dict = ydl.extract_info(url, download=True)
                    title = info_dict.get('title', 'Unknown Title')
                    results.append({"url": url, "status": "success", "title": title})
                except Exception as e:
                    errors.append(f"Failed to download {url}: {str(e)}")
                    
        return results, errors
