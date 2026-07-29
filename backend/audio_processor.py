import os
import subprocess
import shutil
from typing import List, Dict, Any, Optional

import mutagen
from mutagen.mp3 import MP3
from mutagen.id3 import ID3, TIT2, TPE1, TALB, TDRC, TRCK, APIC, TCON, COMM, TPE2, TCOM, TPOS
from mutagen.flac import FLAC, Picture
from mutagen.mp4 import MP4, MP4Cover
from mutagen.wave import WAVE
import mutagen.id3

class AudioProcessor:
    @staticmethod
    def get_metadata(file_path: str) -> Dict[str, Any]:
        """Extracts metadata from an audio file."""
        metadata = {
            "path": file_path,
            "filename": os.path.basename(file_path),
            "title": "",
            "artist": "",
            "album": "",
            "year": "",
            "track": "",
            "genre": "",
            "comment": "",
            "album_artist": "",
            "composer": "",
            "discnumber": "",
            "format": os.path.splitext(file_path)[1].lower().replace(".", ""),
            "has_cover": False
        }
        
        try:
            f = mutagen.File(file_path)
            if f is None:
                return metadata
                
            if isinstance(f, MP3) or isinstance(f, WAVE):
                if f.tags is None:
                    try:
                        f.add_tags()
                    except mutagen.MutagenError:
                        pass
                
                tags = f.tags
                if tags:
                    metadata["title"] = str(tags.get("TIT2", ""))
                    metadata["artist"] = str(tags.get("TPE1", ""))
                    metadata["album"] = str(tags.get("TALB", ""))
                    metadata["year"] = str(tags.get("TDRC", str(tags.get("TYER", ""))))
                    # Strip "track/total" format down to just track number
                    raw_track = str(tags.get("TRCK", ""))
                    metadata["track"] = raw_track.split("/")[0].strip()
                    
                    # Read new fields
                    metadata["genre"] = str(tags.get("TCON", ""))
                    comment_val = ""
                    for key in tags.keys():
                        if key.startswith("COMM"):
                            comment_val = str(tags[key])
                            break
                    metadata["comment"] = comment_val
                    metadata["album_artist"] = str(tags.get("TPE2", ""))
                    metadata["composer"] = str(tags.get("TCOM", ""))
                    metadata["discnumber"] = str(tags.get("TPOS", "")).split("/")[0].strip()
                    
                    for key in tags.keys():
                        if key.startswith("APIC"):
                            metadata["has_cover"] = True
                            break

            elif isinstance(f, FLAC):
                metadata["title"] = f.get("title", [""])[0]
                metadata["artist"] = f.get("artist", [""])[0]
                metadata["album"] = f.get("album", [""])[0]
                metadata["year"] = f.get("date", [""])[0]
                raw_track = f.get("tracknumber", [""])[0]
                metadata["track"] = str(raw_track).split("/")[0].strip()
                
                # Read new fields
                metadata["genre"] = f.get("genre", [""])[0]
                metadata["comment"] = f.get("comment", [""])[0]
                metadata["album_artist"] = f.get("albumartist", f.get("album artist", [""]))[0]
                metadata["composer"] = f.get("composer", [""])[0]
                metadata["discnumber"] = str(f.get("discnumber", [""])[0]).split("/")[0].strip()
                
                if f.pictures:
                    metadata["has_cover"] = True

            elif isinstance(f, MP4):
                tags = f.tags
                if tags:
                    # Always coerce to str to avoid MP4FreeForm / bytes issues
                    title_val = tags.get("\xa9nam", [""])
                    metadata["title"] = str(title_val[0]) if title_val else ""
                    
                    artist_val = tags.get("\xa9ART", [""])
                    metadata["artist"] = str(artist_val[0]) if artist_val else ""
                    
                    album_val = tags.get("\xa9alb", [""])
                    metadata["album"] = str(album_val[0]) if album_val else ""
                    
                    year_val = tags.get("\xa9day", [""])
                    metadata["year"] = str(year_val[0]) if year_val else ""
                    
                    trkn = tags.get("trkn")
                    if trkn and len(trkn) > 0 and len(trkn[0]) > 0:
                        metadata["track"] = str(trkn[0][0])
                        
                    # Read new fields
                    genre_val = tags.get("\xa9gen", [""])
                    metadata["genre"] = str(genre_val[0]) if genre_val else ""

                    comment_val = tags.get("\xa9cmt", [""])
                    metadata["comment"] = str(comment_val[0]) if comment_val else ""

                    album_artist_val = tags.get("aART", [""])
                    metadata["album_artist"] = str(album_artist_val[0]) if album_artist_val else ""

                    composer_val = tags.get("\xa9wrt", [""])
                    metadata["composer"] = str(composer_val[0]) if composer_val else ""

                    disk_val = tags.get("disk")
                    if disk_val and len(disk_val) > 0 and len(disk_val[0]) > 0:
                        metadata["discnumber"] = str(disk_val[0][0])
                        
                    if tags.get("covr"):
                        metadata["has_cover"] = True

        except Exception as e:
            print(f"Error reading metadata from {file_path}: {e}")
            
        return metadata


    @staticmethod
    def convert_audio(input_path: str, output_path: str, bitrate: str = "", reduce_volume: bool = False) -> bool:
        """Converts audio from one format to another using static-ffmpeg, optionally setting bitrate and volume reduction (-25%)."""
        try:
            # Determine paths for static_ffmpeg executable
            import static_ffmpeg
            static_ffmpeg.add_paths() # Adds ffmpeg to PATH
            
            cmd = ["ffmpeg", "-y", "-i", input_path]
            if bitrate:
                cmd.extend(["-b:a", bitrate])
            if reduce_volume:
                cmd.extend(["-filter:a", "volume=0.75"])
            cmd.extend(["-map_metadata", "0", output_path])
            
            subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            return True
        except Exception as e:
            print(f"Conversion error for {input_path}: {e}")
            return False

    @staticmethod
    def apply_tags(file_path: str, tags_dict: Dict[str, Any], cover_path: Optional[str] = None):
        """Applies tags to the audio file."""
        try:
            f = mutagen.File(file_path)
            if f is None:
                # Re-load if needed, e.g. after conversion
                ext = os.path.splitext(file_path)[1].lower()
                if ext == ".mp3":
                    f = MP3(file_path)
                elif ext == ".flac":
                    f = FLAC(file_path)
                elif ext == ".m4a":
                    f = MP4(file_path)
                elif ext == ".wav":
                    f = WAVE(file_path)
                else:
                    return

            if isinstance(f, MP3) or isinstance(f, WAVE):
                # Clear all existing ID3 frames first — prevents stale/malformed tags
                # left by ffmpeg's -map_metadata 0 (common when converting M4A → MP3)
                if f.tags is not None:
                    f.tags.clear()
                else:
                    f.add_tags()
                
                tags = f.tags
                if tags_dict.get("title"):
                    tags.add(TIT2(encoding=3, text=tags_dict["title"]))
                if tags_dict.get("artist"):
                    tags.add(TPE1(encoding=3, text=tags_dict["artist"]))
                if tags_dict.get("album"):
                    tags.add(TALB(encoding=3, text=tags_dict["album"]))
                if tags_dict.get("year"):
                    tags.add(TDRC(encoding=3, text=tags_dict["year"]))
                
                if tags_dict.get("track"):
                    tags.add(TRCK(encoding=3, text=str(tags_dict["track"])))
                    
                # Save new fields
                if tags_dict.get("genre"):
                    tags.add(TCON(encoding=3, text=tags_dict["genre"]))
                if tags_dict.get("comment"):
                    tags.add(COMM(encoding=3, lang='eng', desc='', text=[tags_dict["comment"]]))
                if tags_dict.get("album_artist"):
                    tags.add(TPE2(encoding=3, text=tags_dict["album_artist"]))
                if tags_dict.get("composer"):
                    tags.add(TCOM(encoding=3, text=tags_dict["composer"]))
                if tags_dict.get("discnumber"):
                    tags.add(TPOS(encoding=3, text=str(tags_dict["discnumber"])))
                    
                if cover_path and os.path.exists(cover_path):
                    # Remove existing APIC tags
                    keys_to_remove = [k for k in tags.keys() if k.startswith("APIC")]
                    for k in keys_to_remove:
                        tags.pop(k)
                        
                    with open(cover_path, "rb") as img_file:
                        data = img_file.read()
                        mime_type = 'image/jpeg' if cover_path.lower().endswith(('.jpg', '.jpeg')) else 'image/png'
                        tags.add(APIC(
                            encoding=3, 
                            mime=mime_type,
                            type=3, desc=u'Cover', data=data
                        ))
                if isinstance(f, MP3):
                    f.save(v2_version=3)
                else:
                    f.save()

            elif isinstance(f, FLAC):
                if tags_dict.get("title"):
                    f["title"] = tags_dict["title"]
                if tags_dict.get("artist"):
                    f["artist"] = tags_dict["artist"]
                if tags_dict.get("album"):
                    f["album"] = tags_dict["album"]
                if tags_dict.get("year"):
                    f["date"] = tags_dict["year"]
                if tags_dict.get("track"):
                    f["tracknumber"] = tags_dict["track"]
                    
                # Save new fields
                if tags_dict.get("genre"):
                    f["genre"] = [tags_dict["genre"]]
                if tags_dict.get("comment"):
                    f["comment"] = [tags_dict["comment"]]
                if tags_dict.get("album_artist"):
                    f["albumartist"] = [tags_dict["album_artist"]]
                if tags_dict.get("composer"):
                    f["composer"] = [tags_dict["composer"]]
                if tags_dict.get("discnumber"):
                    f["discnumber"] = [str(tags_dict["discnumber"])]
                    
                if cover_path and os.path.exists(cover_path):
                    with open(cover_path, "rb") as img_file:
                        pic = Picture()
                        pic.data = img_file.read()
                        pic.type = 3
                        pic.mime = 'image/jpeg' if cover_path.lower().endswith(('.jpg', '.jpeg')) else 'image/png'
                        f.clear_pictures()
                        f.add_picture(pic)
                f.save()

            elif isinstance(f, MP4):
                if f.tags is None:
                    f.add_tags()
                tags = f.tags
                if tags_dict.get("title"):
                    tags["\xa9nam"] = [tags_dict["title"]]
                if tags_dict.get("artist"):
                    tags["\xa9ART"] = [tags_dict["artist"]]
                if tags_dict.get("album"):
                    tags["\xa9alb"] = [tags_dict["album"]]
                if tags_dict.get("year"):
                    tags["\xa9day"] = [tags_dict["year"]]
                if tags_dict.get("track"):
                    try:
                        tags["trkn"] = [(int(tags_dict["track"]), 0)]
                    except ValueError:
                        pass
                
                # Save new fields
                if tags_dict.get("genre"):
                    tags["\xa9gen"] = [tags_dict["genre"]]
                if tags_dict.get("comment"):
                    tags["\xa9cmt"] = [tags_dict["comment"]]
                if tags_dict.get("album_artist"):
                    tags["aART"] = [tags_dict["album_artist"]]
                if tags_dict.get("composer"):
                    tags["\xa9wrt"] = [tags_dict["composer"]]
                if tags_dict.get("discnumber"):
                    try:
                        tags["disk"] = [(int(tags_dict["discnumber"]), 0)]
                    except ValueError:
                        pass
                        
                if cover_path and os.path.exists(cover_path):
                    with open(cover_path, "rb") as img_file:
                        fmt = MP4Cover.FORMAT_JPEG if cover_path.lower().endswith(('.jpg', '.jpeg')) else MP4Cover.FORMAT_PNG
                        tags["covr"] = [MP4Cover(img_file.read(), imageformat=fmt)]
                f.save()

        except Exception as e:
            print(f"Error applying tags to {file_path}: {e}")

