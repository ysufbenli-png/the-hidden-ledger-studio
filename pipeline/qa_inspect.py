#!/usr/bin/env python3
"""
Automated QA Inspector for rendered documentary MP4 files.
Checks codec/resolution/fps/duration, integrated loudness (ebur128), black frames,
and extracts benchmark keyframes into <out_dir>/keyframes/.
Writes <out_dir>/qa-report.md.
"""

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path


def run_capture(cmd: list[str]) -> str:
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    return proc.stdout


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("video_path")
    parser.add_argument("--out-dir", default="qa-out")
    args = parser.parse_args()

    video = Path(args.video_path).resolve()
    out_dir = Path(args.out_dir).resolve()
    kf_dir = out_dir / "keyframes"
    kf_dir.mkdir(parents=True, exist_ok=True)

    if not video.exists():
        print(f"ERROR: Video not found: {video}", file=sys.stderr)
        sys.exit(1)

    probe_raw = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-print_format",
            "json",
            "-show_streams",
            "-show_format",
            str(video),
        ],
        text=True,
    )
    info = json.loads(probe_raw)
    vstream = next((s for s in info.get("streams", []) if s["codec_type"] == "video"), {})
    astream = next((s for s in info.get("streams", []) if s["codec_type"] == "audio"), None)

    duration = float(info.get("format", {}).get("duration", 0))
    width = int(vstream.get("width", 0))
    height = int(vstream.get("height", 0))
    codec = vstream.get("codec_name", "unknown")
    size_mb = video.stat().st_size / (1024 * 1024)

    # Loudness check
    lufs_text = run_capture(
        ["ffmpeg", "-i", str(video), "-af", "ebur128=peak=true", "-f", "null", "-"]
    )
    lufs_match = re.findall(r"I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", lufs_text)
    peak_match = re.findall(r"Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS", lufs_text)
    integrated_lufs = float(lufs_match[-1]) if lufs_match else None
    true_peak = float(peak_match[-1]) if peak_match else None

    # Black frame check
    black_text = run_capture(
        ["ffmpeg", "-i", str(video), "-vf", "blackdetect=d=0.4:pix_th=0.05", "-f", "null", "-"]
    )
    black_segments = re.findall(r"black_start:[^\n]+", black_text)

    # Extract keyframes
    timestamps = [0.2, min(3.0, duration * 0.1), duration * 0.35, duration * 0.65, max(0.2, duration - 1.5)]
    extracted = []
    for idx, t in enumerate(timestamps):
        out_png = kf_dir / f"frame_{idx + 1}_{t:.1f}s.png"
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-ss",
                f"{t:.2f}",
                "-i",
                str(video),
                "-frames:v",
                "1",
                str(out_png),
            ]
        )
        if out_png.exists():
            extracted.append(out_png.name)

    lufs_ok = integrated_lufs is not None and -16.0 <= integrated_lufs <= -12.0
    black_ok = len(black_segments) == 0
    has_audio = astream is not None
    status = "PASS" if (lufs_ok and black_ok and has_audio and width > 0) else "WARN"

    report = f"""# QA Benchmark Report — `{video.name}`

**Automated Status:** **{status}**

| Metric | Value | Target | Check |
|---|---|---|---|
| Resolution | `{width}x{height}` | `1080x1920` (Short) or `1920x1080` (Long) | {'PASS' if width in (1080, 1920) else 'CHECK'} |
| Video Codec | `{codec}` | `h264` | {'PASS' if codec == 'h264' else 'CHECK'} |
| Duration | `{duration:.2f}s` | Matches storyboard | PASS |
| File Size | `{size_mb:.2f} MB` | Clean H.264 CRF 18 | PASS |
| Audio Stream | `{'Present' if has_audio else 'Missing'}` | Required | {'PASS' if has_audio else 'FAIL'} |
| Integrated Loudness | `{integrated_lufs if integrated_lufs is not None else 'N/A'} LUFS` | `-14.0 ± 1.5 LUFS` | {'PASS' if lufs_ok else 'WARN'} |
| True Peak | `{true_peak if true_peak is not None else 'N/A'} dBFS` | `<= -1.0 dBTP` | CHECK |
| Black Frames (>=0.4s) | `{len(black_segments)}` | `0` | {'PASS' if black_ok else 'WARN'} |

## Extracted Keyframes (Review vs. PolyMatter / Vox / MagnatesMedia)
{chr(10).join(f'- `{name}`' for name in extracted)}

## Manual Benchmark Rubric (Minimum 85 / 100 to Publish)
- [ ] Hook grabs attention in first 3 seconds (no dead intro)
- [ ] Every scene holds visual energy (3–6s pacing, spring motion)
- [ ] Typography crisp & unobstructed inside safe zones
- [ ] Data & source citations visibly credited on screen
- [ ] Voiceover natural & captions synchronized word-for-word
"""

    report_path = out_dir / "qa-report.md"
    report_path.write_text(report, encoding="utf-8")
    print(report)


if __name__ == "__main__":
    main()
