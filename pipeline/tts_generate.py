#!/usr/bin/env python3
"""
Generate documentary voiceover per scene using 100% free open-source engines:
1. Primary (if installed): Kokoro-82M (MIT/Apache)
2. Fallback (always available on CI): Microsoft Edge-TTS (supports per-storyboard
   edgeVoice, ttsRate, ttsPitch — e.g. deadpan British en-GB-RyanNeural for ironic quizzes!)

For `ironic-quiz` scenes with `narrationSetup` and `narrationPunchline`, synthesizes:
  [setup audio] + [exact countdownSec silence] + [punchline audio]
and records `setupDurSec` & `countdownSec` in storyboard.resolved.json so Remotion
animations and countdown tick/buzzer/ding SFX sync to the millisecond.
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


def concat_wavs(wavs: list[Path], out_wav: Path, list_file: Path) -> None:
    list_file.write_text(
        "\n".join(f"file '{p.as_posix()}'" for p in wavs),
        encoding="utf-8",
    )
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
            str(out_wav),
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


async def edge_synth(text: str, out_mp3: Path, voice: str, rate: str, pitch: str) -> None:
    import edge_tts  # type: ignore

    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    await communicate.save(str(out_mp3))


def generate_segment_audio(
    text: str,
    out_wav: Path,
    kokoro_voice: str,
    edge_voice: str,
    rate: str,
    pitch: str,
    force_edge: bool,
) -> str:
    if not force_edge and try_kokoro_synth(text, out_wav, kokoro_voice):
        return f"kokoro:{kokoro_voice}"

    tmp_mp3 = out_wav.with_suffix(".mp3")
    asyncio.run(edge_synth(text, tmp_mp3, voice=edge_voice, rate=rate, pitch=pitch))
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

    # Prefer storyboard-specific expressive voice over workflow default
    kokoro_voice = sb.get("voice", "am_michael")
    edge_voice = sb.get("edgeVoice") or args.edge_voice
    tts_rate = sb.get("ttsRate", "+2%")
    tts_pitch = sb.get("ttsPitch", "-1Hz")
    force_edge = args.force_edge or bool(sb.get("edgeVoice"))

    concat_entries: list[Path] = []

    print(f"Synthesizing {len(sb['scenes'])} scenes for {sb['id']} [voice={edge_voice}, rate={tts_rate}, pitch={tts_pitch}]...")
    for idx, scene in enumerate(sb["scenes"]):
        scene_wav = audio_dir / f"scene_{idx:02d}_{scene['id']}.wav"

        reveal_text = scene.get("narrationPunchline") or scene.get("narrationReveal")
        if (
            scene.get("type")
            in (
                "ironic-quiz",
                "kelime-oyunu",
                "missing-vowels",
                "lingo-word",
                "passaparola-wheel",
                "deal-or-trap",
                "split-or-steal",
                "press-one-button",
            )
            and scene.get("narrationSetup")
            and reveal_text
        ):
            if scene.get("type") in ("passaparola-wheel", "deal-or-trap", "split-or-steal", "press-one-button"):
                default_cd = 1.8
            elif scene.get("type") == "ironic-quiz":
                default_cd = 2.2
            else:
                default_cd = 3.0
            countdown_sec = float(scene.get("countdownSec", default_cd))
            setup_wav = audio_dir / f"scene_{idx:02d}_setup.wav"
            gap_wav = audio_dir / f"scene_{idx:02d}_gap.wav"
            punch_wav = audio_dir / f"scene_{idx:02d}_punch.wav"

            eng = generate_segment_audio(
                scene["narrationSetup"],
                setup_wav,
                kokoro_voice=kokoro_voice,
                edge_voice=edge_voice,
                rate=tts_rate,
                pitch=tts_pitch,
                force_edge=force_edge,
            )
            create_silence_wav(gap_wav, countdown_sec)
            generate_segment_audio(
                reveal_text,
                punch_wav,
                kokoro_voice=kokoro_voice,
                edge_voice=edge_voice,
                rate=tts_rate,
                pitch=tts_pitch,
                force_edge=force_edge,
            )

            setup_dur = probe_duration(setup_wav)
            scene["setupDurSec"] = round(setup_dur, 3)
            scene["countdownSec"] = round(countdown_sec, 3)

            concat_wavs(
                [setup_wav, gap_wav, punch_wav],
                scene_wav,
                audio_dir / f"scene_{idx:02d}_concat.txt",
            )
            raw_dur = probe_duration(scene_wav)
            scene["durationSec"] = round(raw_dur + PAUSE_SEC, 3)
            print(
                f"  [{idx + 1}/{len(sb['scenes'])}] {scene['id']} (quiz) -> setup={setup_dur:.2f}s + gap={countdown_sec:.2f}s + total={raw_dur:.2f}s [{eng}]"
            )
        else:
            eng = generate_segment_audio(
                scene["narration"],
                scene_wav,
                kokoro_voice=kokoro_voice,
                edge_voice=edge_voice,
                rate=tts_rate,
                pitch=tts_pitch,
                force_edge=force_edge,
            )
            raw_dur = probe_duration(scene_wav)
            scene["durationSec"] = max(2.2, round(raw_dur + PAUSE_SEC, 3))
            print(f"  [{idx + 1}/{len(sb['scenes'])}] {scene['id']} -> {raw_dur:.2f}s (+{PAUSE_SEC}s) [{eng}]")

        concat_entries.append(scene_wav)
        concat_entries.append(silence_wav)

    narration_raw = audio_dir / "narration_raw.wav"
    concat_wavs(concat_entries, narration_raw, audio_dir / "concat.txt")

    resolved_path = ep_dir / "storyboard.resolved.json"
    resolved_path.write_text(json.dumps(sb, indent=2, ensure_ascii=False), encoding="utf-8")
    total_dur = probe_duration(narration_raw)
    print(f"Done: {narration_raw} ({total_dur:.2f}s total) -> {resolved_path}")


if __name__ == "__main__":
    main()
