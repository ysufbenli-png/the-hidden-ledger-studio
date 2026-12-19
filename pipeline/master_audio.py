#!/usr/bin/env python3
"""
Master documentary narration to YouTube broadcast standard (-14 LUFS, -1 dBTP)
with procedural dark documentary underscore (sidechain ducked under voice) and
frame-accurate scene transition SFX.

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
    parser.add_argument("--bgm", default="", help="Optional custom CC0 background music file path")
    parser.add_argument("--no-sfx", action="store_true", help="Disable procedural BGM and SFX generation")
    args = parser.parse_args()

    ep_dir = Path(args.episode_dir).resolve()
    studio_dir = Path(args.studio_dir).resolve()
    raw_wav = ep_dir / "audio" / "narration_raw.wav"
    resolved_path = ep_dir / "storyboard.resolved.json"

    if not raw_wav.exists() or not resolved_path.exists():
        print("ERROR: Run tts_generate.py first.", file=sys.stderr)
        sys.exit(1)

    bgm_path = Path(args.bgm).resolve() if args.bgm else (ep_dir / "audio" / "bgm_bed.wav")
    sfx_path = ep_dir / "audio" / "sfx_track.wav"

    if not args.no_sfx:
        sd_script = Path(__file__).resolve().parent / "sound_design.py"
        if sd_script.exists():
            subprocess.check_call([sys.executable, str(sd_script), str(ep_dir)])

    master_mp3 = ep_dir / "audio" / "master_audio.mp3"
    voice_chain = (
        "highpass=f=80,"
        "equalizer=f=175:t=q:w=1.2:g=1.8,"
        "equalizer=f=3200:t=q:w=1.5:g=2.2,"
        "acompressor=threshold=-18dB:ratio=3.2:attack=8:release=120:makeup=2.2,"
        "alimiter=limit=0.95"
    )

    has_bgm = (not args.no_sfx) and bgm_path.exists()
    has_sfx = (not args.no_sfx) and sfx_path.exists()

    if has_bgm and has_sfx:
        filter_complex = (
            f"[0:a]{voice_chain},asplit=2[vox_mix][vox_sc];"
            f"[1:a]aloop=loop=-1:size=2e+09,volume=0.14[bed_raw];"
            f"[bed_raw][vox_sc]sidechaincompress=threshold=0.025:ratio=7:attack=35:release=380[bed_duck];"
            f"[2:a]volume=0.30[sfx_lvl];"
            f"[vox_mix][bed_duck][sfx_lvl]amix=inputs=3:duration=first:normalize=0:dropout_transition=2,"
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
                "-i",
                str(sfx_path),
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
        print("Mixed narration + sidechain-ducked underscore + synced SFX.")
    elif has_bgm:
        filter_complex = (
            f"[0:a]{voice_chain},asplit=2[vox_mix][vox_sc];"
            f"[1:a]aloop=loop=-1:size=2e+09,volume=0.14[bed_raw];"
            f"[bed_raw][vox_sc]sidechaincompress=threshold=0.025:ratio=7:attack=35:release=380[bed_duck];"
            f"[vox_mix][bed_duck]amix=inputs=2:duration=first:normalize=0:dropout_transition=2,"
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
                f"{voice_chain},loudnorm=I=-14:TP=-1.0:LRA=11",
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
