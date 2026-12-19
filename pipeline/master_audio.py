#!/usr/bin/env python3
"""
Master documentary narration to YouTube broadcast standard (-14 LUFS, -1 dBTP)
using FFmpeg EQ, gentle compression, and loudnorm.
Copies mastered audio into studio/public/audio/<id>.mp3 and writes
studio/public/current-episode.json props file for Remotion rendering.
"""

import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("episode_dir")
    parser.add_argument("--studio-dir", default="studio")
    parser.add_argument("--bgm", default="", help="Optional CC0 background music file path")
    args = parser.parse_args()

    ep_dir = Path(args.episode_dir).resolve()
    studio_dir = Path(args.studio_dir).resolve()
    raw_wav = ep_dir / "audio" / "narration_raw.wav"
    resolved_path = ep_dir / "storyboard.resolved.json"

    if not raw_wav.exists() or not resolved_path.exists():
        print("ERROR: Run tts_generate.py first.", file=sys.stderr)
        sys.exit(1)

    master_mp3 = ep_dir / "audio" / "master_audio.mp3"
    voice_chain = (
        "highpass=f=80,"
        "equalizer=f=180:t=q:w=1.2:g=1.5,"
        "equalizer=f=3200:t=q:w=1.5:g=2.0,"
        "acompressor=threshold=-18dB:ratio=3:attack=10:release=120:makeup=2,"
        "loudnorm=I=-14:TP=-1.0:LRA=11"
    )

    bgm_path = Path(args.bgm).resolve() if args.bgm else None
    if bgm_path and bgm_path.exists():
        filter_complex = (
            f"[0:a]{voice_chain}[vox];"
            f"[1:a]aloop=loop=-1:size=2e+09,volume=0.14[bed];"
            f"[bed][vox]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=350[ducked];"
            f"[vox][ducked]amix=inputs=2:duration=first:dropout_transition=2,"
            f"loudnorm=I=-14:TP=-1.0:LRA=11[out]"
        )
        subprocess.check_call(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(raw_wav),
                "-i",
                str(bgm_path),
                "-filter_complex",
                filter_complex,
                "-map",
                "[out]",
                "-c:a",
                "libmp3lame",
                "-b:a",
                "192k",
                str(master_mp3),
            ]
        )
    else:
        subprocess.check_call(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(raw_wav),
                "-af",
                voice_chain,
                "-c:a",
                "libmp3lame",
                "-b:a",
                "192k",
                str(master_mp3),
            ]
        )

    sb = json.loads(resolved_path.read_text(encoding="utf-8"))
    public_audio_dir = studio_dir / "public" / "audio"
    public_audio_dir.mkdir(parents=True, exist_ok=True)

    audio_filename = f"{sb['id']}.mp3"
    shutil.copy2(master_mp3, public_audio_dir / audio_filename)
    sb["audioFile"] = f"audio/{audio_filename}"

    props_path = studio_dir / "public" / "current-episode.json"
    props_path.write_text(json.dumps({"storyboard": sb}, indent=2, ensure_ascii=False), encoding="utf-8")
    resolved_path.write_text(json.dumps(sb, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"Mastered -> {master_mp3}")
    print(f"Props ready -> {props_path}")


if __name__ == "__main__":
    main()
