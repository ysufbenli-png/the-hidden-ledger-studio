#!/usr/bin/env python3
"""
Procedural Cinema Sound Design Engine (100% Free, Pure NumPy + SoundFile).
Zero external downloads, zero copyright risk, zero CI flakiness.

Generates inside <episode_dir>/audio/:
  - bgm_bed.wav   : Dark D-minor documentary underscore pad + subtle pulse
  - sfx_track.wav : Frame-accurate transition SFX synced to storyboard.resolved.json
                    ('sub-boom', 'whoosh', 'click', 'paper')
"""

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000


def lowpass_moving_avg(signal: np.ndarray, window: int) -> np.ndarray:
    if window <= 1:
        return signal
    kernel = np.ones(window, dtype=np.float32) / float(window)
    return np.convolve(signal, kernel, mode="same")


def bandpass_fft(signal: np.ndarray, low_hz: float, high_hz: float, sr: int = SR) -> np.ndarray:
    freqs = np.fft.rfftfreq(len(signal), d=1.0 / sr)
    spec = np.fft.rfft(signal)
    mask = (freqs >= low_hz) & (freqs <= high_hz)
    # Soft cosine edges for cleaner sweep
    spec *= mask.astype(np.float32)
    return np.fft.irfft(spec, n=len(signal)).astype(np.float32)


def make_bgm_bed(duration_sec: float) -> np.ndarray:
    """Warm dark D-minor documentary drone + subtle rhythmic pulse."""
    n = int(round((duration_sec + 1.5) * SR))
    t = np.linspace(0, duration_sec + 1.5, n, endpoint=False, dtype=np.float32)

    # D minor / Dsus2 tension chord (D2, A2, F3, C4) with slow breathing detune
    freqs = [
        (73.42, 0.34, 0.08),   # D2 sub foundation
        (110.00, 0.22, 0.11),  # A2 fifth
        (146.83, 0.14, 0.06),  # D3 octave
        (174.61, 0.10, 0.13),  # F3 minor third
        (261.63, 0.05, 0.09),  # C4 tension seventh
    ]
    bed = np.zeros(n, dtype=np.float32)
    for f, amp, lfo_hz in freqs:
        detune = 0.003 * np.sin(2.0 * np.pi * lfo_hz * t)
        phase = 2.0 * np.pi * f * (t + detune * 0.12)
        env = 0.65 + 0.35 * np.sin(2.0 * np.pi * (lfo_hz * 0.7) * t + f * 0.1)
        bed += amp * env * np.sin(phase)

    # Subtle documentary heartbeat pulse (~100 BPM = 1.667 Hz)
    pulse_lfo = np.clip(np.sin(2.0 * np.pi * 1.0 * t - np.pi / 2), 0.0, 1.0) ** 4
    pulse = 0.16 * pulse_lfo * np.sin(2.0 * np.pi * 55.0 * t)
    bed += pulse

    # Warm low-passed pink-ish room air
    rng = np.random.default_rng(42)
    noise = rng.standard_normal(n).astype(np.float32)
    air = bandpass_fft(noise, 120.0, 520.0) * 0.035
    bed += air

    # Smooth fade-in and fade-out
    fade_in = min(n // 4, int(1.8 * SR))
    fade_out = min(n // 4, int(2.4 * SR))
    bed[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)
    bed[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)

    # Soft normalize peak to 0.75 before FFmpeg mixing
    peak = float(np.max(np.abs(bed))) or 1.0
    return (bed / peak * 0.75).astype(np.float32)


def sfx_sub_boom() -> np.ndarray:
    """Cinematic pitch-dropping bass hit (78Hz -> 29Hz)."""
    dur = 1.15
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    freq = 29.0 + (78.0 - 29.0) * np.exp(-t * 5.2)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    attack = np.clip(t / 0.012, 0.0, 1.0)
    decay = np.exp(-t * 3.1)
    body = np.sin(phase) * attack * decay
    # Slight harmonic grit for phone speakers
    grit = 0.22 * np.sin(phase * 2.0) * attack * np.exp(-t * 5.5)
    sig = np.tanh((body + grit) * 1.6)
    return (sig * 0.85).astype(np.float32)


def sfx_whoosh(seed: int = 7) -> np.ndarray:
    """Crisp documentary air-sweep transition."""
    dur = 0.52
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(seed)
    noise = rng.standard_normal(n).astype(np.float32)
    low_band = bandpass_fft(noise, 180.0, 900.0)
    mid_band = bandpass_fft(noise, 650.0, 2600.0)
    env = np.sin(np.pi * (t / dur)) ** 1.8
    # Sweep energy from mid -> low
    mix = (1.0 - t / dur) * mid_band + (t / dur) * low_band
    sig = mix * env
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.55).astype(np.float32)


def sfx_click() -> np.ndarray:
    """Sharp tactile UI pop/click for phone mockup & alerts."""
    dur = 0.14
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    env = np.exp(-t * 48.0)
    tone = 0.65 * np.sin(2.0 * np.pi * 1350.0 * t) + 0.35 * np.sin(2.0 * np.pi * 2400.0 * t)
    sig = tone * env
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.60).astype(np.float32)


def sfx_paper(seed: int = 19) -> np.ndarray:
    """Subtle crisp paper slide/rustle for newspaper & document clippings."""
    dur = 0.38
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(seed)
    noise = rng.standard_normal(n).astype(np.float32)
    crisp = bandpass_fft(noise, 1400.0, 5600.0)
    env = np.sin(np.pi * (t / dur)) ** 1.2 * (0.7 + 0.3 * np.sin(2.0 * np.pi * 22.0 * t))
    sig = crisp * env
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.42).astype(np.float32)


def place(track: np.ndarray, clip: np.ndarray, start_sec: float, gain: float = 1.0) -> None:
    start_idx = max(0, int(round(start_sec * SR)))
    if start_idx >= len(track):
        return
    end_idx = min(len(track), start_idx + len(clip))
    track[start_idx:end_idx] += clip[: end_idx - start_idx] * gain


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("episode_dir")
    args = parser.parse_args()

    ep_dir = Path(args.episode_dir).resolve()
    resolved_path = ep_dir / "storyboard.resolved.json"
    if not resolved_path.exists():
        print(f"ERROR: Missing {resolved_path}", file=sys.stderr)
        sys.exit(1)

    sb = json.loads(resolved_path.read_text(encoding="utf-8"))
    scenes = sb.get("scenes", [])
    total_dur = float(sum(s.get("durationSec", 4.0) for s in scenes))

    audio_dir = ep_dir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    # 1. Generate ambient underscore bed
    bgm = make_bgm_bed(total_dur)
    bgm_path = audio_dir / "bgm_bed.wav"
    sf.write(str(bgm_path), bgm, SR)

    # 2. Generate scene-synced SFX track
    sfx_track = np.zeros(int(round((total_dur + 1.5) * SR)), dtype=np.float32)
    cursor = 0.0
    for idx, scene in enumerate(scenes):
        sfx_kind = scene.get("sfx", "whoosh")
        if sfx_kind == "sub-boom":
            place(sfx_track, sfx_sub_boom(), cursor, gain=0.95)
        elif sfx_kind == "whoosh":
            place(sfx_track, sfx_whoosh(seed=7 + idx), max(0.0, cursor - 0.08), gain=0.68)
        elif sfx_kind == "click":
            place(sfx_track, sfx_whoosh(seed=30 + idx), max(0.0, cursor - 0.06), gain=0.42)
            place(sfx_track, sfx_click(), cursor + 0.55, gain=0.72)
        elif sfx_kind == "paper":
            place(sfx_track, sfx_paper(seed=19 + idx), cursor + 0.04, gain=0.80)
        cursor += float(scene.get("durationSec", 4.0))

    # Clamp safely
    sfx_track = np.clip(sfx_track, -0.95, 0.95)
    sfx_path = audio_dir / "sfx_track.wav"
    sf.write(str(sfx_path), sfx_track, SR)

    print(f"Generated cinema sound design: {bgm_path.name}, {sfx_path.name} ({total_dur:.2f}s)")


if __name__ == "__main__":
    main()
