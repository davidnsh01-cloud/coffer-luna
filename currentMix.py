"""Local-only Current edit. Provide one or more completed reelTake folders.
Later takes replace earlier shots with the same index. No frame interpolation.
Example: python currentMix.py Current.mp4 /path/to/film1 /path/to/film2
"""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess

def encoder():
    binary = shutil.which("ffmpeg")
    if binary:
        return binary
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()

def edit(dest, directories):
    if dest.exists() or dest.suffix.lower() != ".mp4":
        raise ValueError("Choose a fresh .mp4 path")
    scenes = {}
    for root in directories:
        data = json.loads((root / "take.json").read_text(encoding="utf-8"))
        if data["preview"] or (data["width"], data["height"], data["fps"]) != (1600, 900, 48):
            raise ValueError("An unedited 1600 x 900 48 fps take is required")
        for cut in data["shots"]:
            source = root / cut["name"]
            files = sorted(source.glob("*.jpg"))
            count = cut["frames"]
            if len(files) != count or count != round(cut["duration"] * 48):
                raise ValueError("Incomplete sequence " + str(source))
            if any(f.name != f"{i:04d}.jpg" for i, f in enumerate(files)):
                raise ValueError("Missing frames in " + str(source))
            scenes[cut["i"]] = (cut, files)
    if sorted(scenes) != list(range(13)):
        raise ValueError("Incomplete film " + str(sorted(scenes)))
    args = [encoder(), "-loglevel", "error", "-nostdin", "-n",
            "-f", "image2pipe", "-vcodec", "mjpeg", "-r", "48", "-i", "pipe:0",
            "-an", "-vf", "scale=1600:900:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
            "-c:v", "libx264", "-threads", "5", "-preset", "slow", "-crf", "16",
            "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
            "-color_trc", "bt709", "-g", "96", "-movflags", "+faststart",
            "-metadata", "title=SELENE · Свет на севере", str(dest)]
    with subprocess.Popen(args, stdin=subprocess.PIPE) as pipe:
        frame = 0
        for i in sorted(scenes):
            cut, files = scenes[i]
            prev = None
            repeats = same = 0
            start = frame
            for f in files:
                b = f.read_bytes()
                if not b.startswith(b"\xff\xd8") or not b.endswith(b"\xff\xd9"):
                    raise ValueError("Bad JPEG " + str(f))
                sig = hashlib.sha256(b).digest()
                same = same + 1 if prev == sig else 0
                repeats = max(repeats, same)
                prev = sig
                pipe.stdin.write(b)
                frame += 1
            print(f"{start/48:7.3f} {cut['name']:12} {len(files):4} frames, max holds {repeats}", flush=True)
        pipe.stdin.close()
        if pipe.wait():
            raise RuntimeError("Encoder failed")
    print(frame, "frames", frame/48, "seconds", dest.stat().st_size, "bytes")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("directories", type=Path, nargs="+")
    params = parser.parse_args()
    edit(params.output, params.directories)
