#!/usr/bin/env python3
"""
Generate documentary voiceover per scene using 100% free open-source engines:
1. Primary (if installed): Kokoro-82M (MIT/Apache)
2. Fallback (always available on CI): Microsoft Edge-TTS (en-US-AndrewNeural)

Updates each scene's durationSec (+ natural pause) in storyboard.resolved.json
and writes audio/narration_raw.wav.
"""

import argparse
import asyncio
import json
import shutil
import subprocess
import sys
from pathlib import Path

PAUSE_SEC = 0.25
EDGE_VOICE_DEFAULT = "en-US-AndrewNeural"


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def convert_to_wav(src: Path, dst: Path) -> None:
    subprocess.check_call(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-i",
            str(src),
            "-ar",
            "48000",
            "-ac",
            "1",
            str(dst),
        ]
    )


def create_silence_wav(dst: Path, seconds: float) -> None:
    subprocess.check_call(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=48000:cl=mono",
            "-t",
            f"{seconds:.3f}",
            str(dst),
        ]
    )


def try_kokoro_synth(text: str, out_wav: Path, voice: str) -> bool:
    try:
        from kokoro import KPipeline  # type: ignore
        import soundfile as sf  # type: ignore
        import numpy as np  # type: ignore

        lang_code = "b" if voice.startswith("b") else "a"
        pipeline = KPipeline(lang_code=lang_code)
        chunks = []
        for _, _, audio in pipeline(text, voice=voice, speed=1.0):
            chunks.append(audio)
        if not chunks:
            return False
        combined = np.concatenate(chunks)
        tmp = out_wav.with_suffix(".kokoro.wav")
        sf.write(str(tmp), combined, 24000)
        convert_to_wav(tmp, out_wav)
        tmp.unlink(missing_ok=True)
        return True
    except Exception:
        return False


async def edge_synth(text: str, out_mp3: Path, voice: str = EDGE_VOICE_DEFAULT) -> None:
    import edge_tts  # type: ignore

    communicate = edge_tts.Communicate(text=text, voice=voice, rate="+2%", pitch="-1Hz")
    await communicate.save(str(out_mp3))


def generate_scene_audio(text: str, out_wav: Path, kokoro_voice: str, edge_voice: str, force_edge: bool) -> str:
    if not force_edge and try_kokoro_synth(text, out_wav, kokoro_voice):
        return f"kokoro:{kokoro_voice}"

    tmp_mp3 = out_wav.with_suffix(".mp3")
    asyncio.run(edge_synth(text, tmp_mp3, voice=edge_voice))
    convert_to_wav(tmp_mp3, out_wav)
    tmp_mp3.unlink(missing_ok=True)
    return f"edge-tts:{edge_voice}"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("episode_dir", help="Path to episode folder containing storyboard.json")
    parser.add_argument("--edge-voice", default=EDGE_VOICE_DEFAULT)
    parser.add_argument("--force-edge", action="store_true", help="Skip Kokoro probe and use edge-tts directly")
    args = parser.parse_args()

    ep_dir = Path(args.episode_dir).resolve()
    sb_path = ep_dir / "storyboard.json"
    if not sb_path.exists():
        print(f"ERROR: Missing {sb_path}", file=sys.stderr)
        sys.exit(1)

    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        print("ERROR: ffmpeg and ffprobe must be installed on PATH.", file=sys.stderr)
        sys.exit(1)

    sb = json.loads(sb_path.read_text(encoding="utf-8"))
    audio_dir = ep_dir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    silence_wav = audio_dir / "_pause.wav"
    create_silence_wav(silence_wav, PAUSE_SEC)

    concat_entries = []
    kokoro_voice = sb.get("voice", "am_michael")

    print(f"Synthesizing {len(sb['scenes'])} scenes for {sb['id']}...")
    for idx, scene in enumerate(sb["scenes"]):
        scene_wav = audio_dir / f"scene_{idx:02d}_{scene['id']}.wav"
        engine = generate_scene_audio(
            scene["narration"],
            scene_wav,
            kokoro_voice=kokoro_voice,
            edge_voice=args.edge_voice,
            force_edge=args.force_edge,
        )
        raw_dur = probe_duration(scene_wav)
        scene_dur = round(raw_dur + PAUSE_SEC, 3)
        scene["durationSec"] = max(2.2, scene_dur)
        concat_entries.append(scene_wav)
        concat_entries.append(silence_wav)
        print(f"  [{idx + 1}/{len(sb['scenes'])}] {scene['id']} -> {raw_dur:.2f}s (+{PAUSE_SEC}s) [{engine}]")

    list_file = audio_dir / "concat.txt"
    list_file.write_text(
        "\n".join(f"file '{p.as_posix()}'" for p in concat_entries),
        encoding="utf-8",
    )

    narration_raw = audio_dir / "narration_raw.wav"
    subprocess.check_call(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_file),
            "-c",
            "copy",
            str(narration_raw),
        ]
    )

    resolved_path = ep_dir / "storyboard.resolved.json"
    resolved_path.write_text(json.dumps(sb, indent=2, ensure_ascii=False), encoding="utf-8")
    total_dur = probe_duration(narration_raw)
    print(f"Done: {narration_raw} ({total_dur:.2f}s total) -> {resolved_path}")


if __name__ == "__main__":
    main()
