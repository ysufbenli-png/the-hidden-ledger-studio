#!/usr/bin/env python3
"""
Align narration_raw.wav with millisecond word timestamps using faster-whisper (CPU int8).
Writes:
  - <episode_dir>/timestamps.json
  - <episode_dir>/captions.srt
  - Updates <episode_dir>/storyboard.resolved.json with wordTimestamps
"""

import argparse
import json
import sys
from pathlib import Path


def format_srt_time(seconds: float) -> str:
    ms = int(round(max(0.0, seconds) * 1000))
    hrs, rem = divmod(ms, 3_600_000)
    mins, rem = divmod(rem, 60_000)
    secs, millis = divmod(rem, 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d},{millis:03d}"


def build_srt(words: list[dict], words_per_line: int = 7) -> str:
    blocks = []
    idx = 1
    for i in range(0, len(words), words_per_line):
        chunk = words[i : i + words_per_line]
        start = format_srt_time(chunk[0]["start"])
        end = format_srt_time(chunk[-1]["end"])
        text = " ".join(w["word"] for w in chunk)
        blocks.append(f"{idx}\n{start} --> {end}\n{text}\n")
        idx += 1
    return "\n".join(blocks)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("episode_dir")
    parser.add_argument("--model", default="base.en")
    parser.add_argument("--language", default="", help="Override language code (defaults to storyboard.language or 'en')")
    args = parser.parse_args()

    ep_dir = Path(args.episode_dir).resolve()
    wav_path = ep_dir / "audio" / "narration_raw.wav"
    resolved_path = ep_dir / "storyboard.resolved.json"

    if not wav_path.exists():
        print(f"ERROR: Missing {wav_path}", file=sys.stderr)
        sys.exit(1)

    lang = args.language.strip()
    if not lang and resolved_path.exists():
        sb_meta = json.loads(resolved_path.read_text(encoding="utf-8"))
        lang = str(sb_meta.get("language", "en")).strip() or "en"
    if not lang:
        lang = "en"

    model_name = args.model
    if lang != "en" and model_name.endswith(".en"):
        model_name = "small"  # Upgrade multilingual Turkish accuracy from base -> small

    from faster_whisper import WhisperModel  # type: ignore

    print(f"Running faster-whisper ({model_name}, lang={lang}, cpu/int8) on {wav_path.name}...")
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(str(wav_path), language=lang, word_timestamps=True)

    words: list[dict] = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            token = w.word.strip()
            if token:
                words.append(
                    {
                        "word": token,
                        "start": round(float(w.start), 3),
                        "end": round(float(w.end), 3),
                    }
                )

    ts_path = ep_dir / "timestamps.json"
    ts_path.write_text(json.dumps(words, indent=2, ensure_ascii=False), encoding="utf-8")

    srt_path = ep_dir / "captions.srt"
    srt_path.write_text(build_srt(words), encoding="utf-8")

    if resolved_path.exists():
        sb = json.loads(resolved_path.read_text(encoding="utf-8"))
        sb["wordTimestamps"] = words
        resolved_path.write_text(json.dumps(sb, indent=2, ensure_ascii=False), encoding="utf-8")

    print(f"Aligned {len(words)} words -> {ts_path.name}, {srt_path.name}")


if __name__ == "__main__":
    main()
