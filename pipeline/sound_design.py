#!/usr/bin/env python3
"""
Procedural Cinema Sound Design Engine (100% Free, Pure NumPy + SoundFile).
Zero external downloads, zero copyright risk, zero CI flakiness.

Generates inside <episode_dir>/audio/:
  - bgm_bed.wav   : Dark D-minor documentary underscore pad + subtle pulse
  - sfx_track.wav : Frame-accurate transition SFX synced to storyboard.resolved.json
                    ('sub-boom', 'whoosh', 'click', 'paper') + ironic-quiz cues
                    (countdown 'tick' x3, dry 'buzzer' on wrongGuess, bright 'ding' on reveal)
"""

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000


def bandpass_fft(signal: np.ndarray, low_hz: float, high_hz: float, sr: int = SR) -> np.ndarray:
    freqs = np.fft.rfftfreq(len(signal), d=1.0 / sr)
    spec = np.fft.rfft(signal)
    mask = (freqs >= low_hz) & (freqs <= high_hz)
    spec *= mask.astype(np.float32)
    return np.fft.irfft(spec, n=len(signal)).astype(np.float32)


def make_bgm_bed(duration_sec: float) -> np.ndarray:
    n = int(round((duration_sec + 1.5) * SR))
    t = np.linspace(0, duration_sec + 1.5, n, endpoint=False, dtype=np.float32)

    freqs = [
        (73.42, 0.34, 0.08),
        (110.00, 0.22, 0.11),
        (146.83, 0.14, 0.06),
        (174.61, 0.10, 0.13),
        (261.63, 0.05, 0.09),
    ]
    bed = np.zeros(n, dtype=np.float32)
    for f, amp, lfo_hz in freqs:
        detune = 0.003 * np.sin(2.0 * np.pi * lfo_hz * t)
        phase = 2.0 * np.pi * f * (t + detune * 0.12)
        env = 0.65 + 0.35 * np.sin(2.0 * np.pi * (lfo_hz * 0.7) * t + f * 0.1)
        bed += amp * env * np.sin(phase)

    pulse_lfo = np.clip(np.sin(2.0 * np.pi * 1.0 * t - np.pi / 2), 0.0, 1.0) ** 4
    bed += 0.16 * pulse_lfo * np.sin(2.0 * np.pi * 55.0 * t)

    rng = np.random.default_rng(42)
    noise = rng.standard_normal(n).astype(np.float32)
    bed += bandpass_fft(noise, 120.0, 520.0) * 0.035

    fade_in = min(n // 4, int(1.8 * SR))
    fade_out = min(n // 4, int(2.4 * SR))
    bed[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)
    bed[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)

    peak = float(np.max(np.abs(bed))) or 1.0
    return (bed / peak * 0.75).astype(np.float32)


def sfx_sub_boom() -> np.ndarray:
    dur = 1.15
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    freq = 29.0 + (78.0 - 29.0) * np.exp(-t * 5.2)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    attack = np.clip(t / 0.012, 0.0, 1.0)
    body = np.sin(phase) * attack * np.exp(-t * 3.1)
    grit = 0.22 * np.sin(phase * 2.0) * attack * np.exp(-t * 5.5)
    return (np.tanh((body + grit) * 1.6) * 0.85).astype(np.float32)


def sfx_whoosh(seed: int = 7) -> np.ndarray:
    dur = 0.52
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    rng = np.random.default_rng(seed)
    noise = rng.standard_normal(n).astype(np.float32)
    low_band = bandpass_fft(noise, 180.0, 900.0)
    mid_band = bandpass_fft(noise, 650.0, 2600.0)
    env = np.sin(np.pi * (t / dur)) ** 1.8
    sig = ((1.0 - t / dur) * mid_band + (t / dur) * low_band) * env
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.55).astype(np.float32)


def sfx_click() -> np.ndarray:
    dur = 0.14
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    env = np.exp(-t * 48.0)
    sig = (0.65 * np.sin(2.0 * np.pi * 1350.0 * t) + 0.35 * np.sin(2.0 * np.pi * 2400.0 * t)) * env
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.60).astype(np.float32)


def sfx_paper(seed: int = 19) -> np.ndarray:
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


def sfx_tick() -> np.ndarray:
    """Crisp clock tick for ironic-quiz countdowns."""
    dur = 0.08
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    env = np.exp(-t * 68.0)
    sig = (0.7 * np.sin(2.0 * np.pi * 1800.0 * t) + 0.3 * np.sin(2.0 * np.pi * 3200.0 * t)) * env
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.65).astype(np.float32)


def sfx_buzzer() -> np.ndarray:
    """Dry satirical game-show wrong-answer buzz."""
    dur = 0.34
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    env = np.clip(t / 0.01, 0.0, 1.0) * np.exp(-t * 4.5)
    saw = (
        np.sign(np.sin(2.0 * np.pi * 145.0 * t)) * 0.45
        + np.sign(np.sin(2.0 * np.pi * 151.0 * t)) * 0.45
    )
    sig = bandpass_fft(saw.astype(np.float32), 120.0, 1600.0) * env
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.62).astype(np.float32)


def sfx_ding() -> np.ndarray:
    """Bright satirical bell ding for the corporate translation reveal."""
    dur = 0.95
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    sig = (
        0.65 * np.sin(2.0 * np.pi * 1046.5 * t) * np.exp(-t * 3.8)
        + 0.35 * np.sin(2.0 * np.pi * 2093.0 * t) * np.exp(-t * 6.2)
        + 0.15 * np.sin(2.0 * np.pi * 3136.0 * t) * np.exp(-t * 9.0)
    )
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.65).astype(np.float32)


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

    bgm = make_bgm_bed(total_dur)
    bgm_path = audio_dir / "bgm_bed.wav"
    sf.write(str(bgm_path), bgm, SR)

    sfx_track = np.zeros(int(round((total_dur + 1.5) * SR)), dtype=np.float32)
    cursor = 0.0
    for idx, scene in enumerate(scenes):
        scene_dur = float(scene.get("durationSec", 4.0))
        if scene.get("type") == "ironic-quiz":
            setup_dur = float(scene.get("setupDurSec", scene_dur * 0.44))
            countdown_sec = float(scene.get("countdownSec", 2.2))
            place(sfx_track, sfx_whoosh(seed=50 + idx), max(0.0, cursor - 0.06), gain=0.45)
            # 3 crisp ticking beats across countdown pause
            for k in range(3):
                t_tick = cursor + setup_dur + (k * (countdown_sec / 3.0))
                place(sfx_track, sfx_tick(), t_tick, gain=0.85)
            # Dry buzzer on wrong guess slash
            buzzer_t = cursor + setup_dur + countdown_sec
            place(sfx_track, sfx_buzzer(), buzzer_t, gain=0.78)
            # Bright ding when ironic corporate translation slams in
            place(sfx_track, sfx_ding(), buzzer_t + 0.85, gain=0.82)
        else:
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
        cursor += scene_dur

    sfx_track = np.clip(sfx_track, -0.95, 0.95)
    sfx_path = audio_dir / "sfx_track.wav"
    sf.write(str(sfx_path), sfx_track, SR)
    print(f"Generated cinema sound design: {bgm_path.name}, {sfx_path.name} ({total_dur:.2f}s)")


if __name__ == "__main__":
    main()
