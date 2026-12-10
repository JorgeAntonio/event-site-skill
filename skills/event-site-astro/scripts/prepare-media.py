"""Prepare media for the site: compress videos, extract posters, clean and resize photos.

Usage:
  python -P prepare-media.py video  <in.mp4> <out.mp4> [--height 1080] [--crf 28]
  python -P prepare-media.py poster <in.mp4> <out.jpg> [--at 1.0]
  python -P prepare-media.py photos <in_dir> <out_dir> [--max 2400]

Uses the ffmpeg bundled with imageio-ffmpeg (pip install imageio-ffmpeg); no separate install needed.
- video: H.264, no audio unless --keep-audio, fast-start so playback begins before the download ends.
- poster: one frame as JPEG, shown before the video plays.
- photos: re-encodes every jpg/png as JPEG, limits the long side to --max pixels and REMOVES ALL
  METADATA (EXIF), including GPS location and camera data. Originals are never modified.
"""
import argparse
import pathlib
import subprocess

import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()


def run(*args):
    r = subprocess.run([FF, "-y", "-hide_banner", "-loglevel", "error", *args], capture_output=True, text=True, errors="replace")
    if r.returncode:
        raise SystemExit(r.stderr[-800:])


def size(path):
    return f"{pathlib.Path(path).stat().st_size / 1024 / 1024:.2f} MB"


def video(a):
    audio = ["-c:a", "aac", "-b:a", "96k"] if a.keep_audio else ["-an"]
    run("-i", a.input, "-vf", f"scale=-2:'min({a.height},ih)'", "-c:v", "libx264", "-crf", str(a.crf), "-preset", "slow",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-map_metadata", "-1", *audio, a.output)
    print(f"{a.input} ({size(a.input)}) -> {a.output} ({size(a.output)})")


def poster(a):
    run("-ss", str(a.at), "-i", a.input, "-frames:v", "1", "-q:v", "3", "-map_metadata", "-1", a.output)
    print(f"poster: {a.output} ({size(a.output)})")


def photos(a):
    out = pathlib.Path(a.output)
    out.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in pathlib.Path(a.input).iterdir() if p.suffix.lower() in {".jpg", ".jpeg", ".png"})
    for p in files:
        dest = out / (p.stem + ".jpg")
        run("-i", str(p), "-vf", f"scale='min({a.max},iw)':'min({a.max},ih)':force_original_aspect_ratio=decrease",
            "-q:v", "3", "-map_metadata", "-1", "-frames:v", "1", str(dest))
        print(f"{p.name} ({size(p)}) -> {dest.name} ({size(dest)})")
    print(f"{len(files)} photos cleaned into {out}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    v = sub.add_parser("video"); v.add_argument("input"); v.add_argument("output")
    v.add_argument("--height", type=int, default=1080); v.add_argument("--crf", type=int, default=28)
    v.add_argument("--keep-audio", action="store_true"); v.set_defaults(fn=video)
    q = sub.add_parser("poster"); q.add_argument("input"); q.add_argument("output")
    q.add_argument("--at", type=float, default=1.0); q.set_defaults(fn=poster)
    f = sub.add_parser("photos"); f.add_argument("input"); f.add_argument("output")
    f.add_argument("--max", type=int, default=2400); f.set_defaults(fn=photos)
    a = ap.parse_args()
    a.fn(a)
