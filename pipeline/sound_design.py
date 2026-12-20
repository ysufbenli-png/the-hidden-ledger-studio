#!/usr/bin/env python3
"""
Procedural Cinema & TV Game Show Sound Design Engine (100% Free, Pure NumPy + SoundFile).
Zero external downloads, zero copyright risk, zero CI flakiness.

BGM Styles (via storyboard.json `bgmStyle`):
  - "documentary" (default): Dark D-minor cinematic underscore pad + subtle pulse
  - "gameshow"             : 120 BPM TV-studio tension pulse (Countdown / Millionaire feel)

Synced SFX cues:
  - Documentary: sub-boom, whoosh, click, paper
  - ironic-quiz: tick x3, dry buzzer, satirical ding
  - kelime-oyunu: tick x3, tile-flip per revealed letter, bright fanfare
  - missing-vowels: tick x3, whoosh, bright fanfare
  - lingo-word: rapid tile-flips on guess rows, tick x3, bright fanfare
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


def make_gameshow_bgm(duration_sec: float) -> np.ndarray:
    """120 BPM suspenseful TV game show pulse (clean, copyright-free)."""
    n = int(round((duration_sec + 1.5) * SR))
    t = np.linspace(0, duration_sec + 1.5, n, endpoint=False, dtype=np.float32)

    beat_hz = 2.0  # 120 BPM
    kick_env = np.exp(-((t * beat_hz) % 1.0) * 9.5)
    bass = 0.38 * kick_env * np.sin(2.0 * np.pi * 65.41 * t)  # C2 muted pulse

    # Alternating suspenseful arpeggio ostinato (eighth notes: 4 Hz)
    step = (np.floor(t * 4.0).astype(np.int64)) % 4
    arp_freqs = np.where(
        step == 0,
        261.63,  # C4
        np.where(step == 1, 311.13, np.where(step == 2, 392.00, 311.13)),  # Eb4, G4, Eb4
    ).astype(np.float32)
    arp_env = np.exp(-((t * 4.0) % 1.0) * 7.5)
    arp = 0.14 * arp_env * np.sin(2.0 * np.pi * np.cumsum(arp_freqs) / SR)

    # Shimmering studio tension pad
    pad = (
        0.12 * np.sin(2.0 * np.pi * 130.81 * t)
        + 0.08 * np.sin(2.0 * np.pi * 196.00 * t)
        + 0.06 * np.sin(2.0 * np.pi * 233.08 * t)
    ) * (0.7 + 0.3 * np.sin(2.0 * np.pi * 0.15 * t))

    bed = bass + arp + pad

    fade_in = min(n // 4, int(0.8 * SR))
    fade_out = min(n // 4, int(1.6 * SR))
    bed[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)
    bed[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)

    peak = float(np.max(np.abs(bed))) or 1.0
    return (bed / peak * 0.72).astype(np.float32)


def make_fun_gameshow_bgm(duration_sec: float) -> np.ndarray:
    """Cheerful 124 BPM major-key (C-G-Am-F) bouncy TV game show groove (copyright-free)."""
    n = int(round((duration_sec + 1.5) * SR))
    t = np.linspace(0, duration_sec + 1.5, n, endpoint=False, dtype=np.float32)

    beat_hz = 124.0 / 60.0  # 124 BPM
    beat_phase = t * beat_hz
    bar_idx = (np.floor(beat_phase / 4.0).astype(np.int64)) % 4

    # Bouncy C - G - Am - F bass roots
    bass_freq = np.where(
        bar_idx == 0, 130.81, np.where(bar_idx == 1, 98.00, np.where(bar_idx == 2, 110.00, 87.31))
    ).astype(np.float32)
    kick_env = np.exp(-(beat_phase % 1.0) * 8.5)
    bass_env = np.exp(-((beat_phase * 2.0) % 1.0) * 7.0)
    kick = 0.34 * kick_env * np.sin(2.0 * np.pi * (52.0 + 70.0 * np.exp(-(beat_phase % 1.0) * 28.0)) * t)
    bass = 0.24 * bass_env * np.sin(2.0 * np.pi * np.cumsum(bass_freq) / SR)

    # Playful marimba / synth eighth-note arpeggios matching C, G, Am, F
    eighth_idx = (np.floor(beat_phase * 2.0).astype(np.int64)) % 8
    c_arp = np.array([523.25, 659.25, 783.99, 1046.50, 783.99, 659.25, 783.99, 659.25], dtype=np.float32)
    g_arp = np.array([392.00, 493.88, 587.33, 783.99, 587.33, 493.88, 587.33, 493.88], dtype=np.float32)
    a_arp = np.array([440.00, 523.25, 659.25, 880.00, 659.25, 523.25, 659.25, 523.25], dtype=np.float32)
    f_arp = np.array([349.23, 440.00, 523.25, 698.46, 523.25, 440.00, 523.25, 440.00], dtype=np.float32)
    arp_freq = np.where(
        bar_idx == 0,
        c_arp[eighth_idx],
        np.where(bar_idx == 1, g_arp[eighth_idx], np.where(bar_idx == 2, a_arp[eighth_idx], f_arp[eighth_idx])),
    ).astype(np.float32)
    arp_env = np.exp(-((beat_phase * 2.0) % 1.0) * 9.0)
    arp_phase = 2.0 * np.pi * np.cumsum(arp_freq) / SR
    marimba = 0.16 * arp_env * (np.sin(arp_phase) + 0.25 * np.sin(2.0 * arp_phase))

    # Crisp offbeat shaker / hi-hat pulse
    rng = np.random.default_rng(108)
    hat_noise = bandpass_fft(rng.standard_normal(n).astype(np.float32), 6200.0, 12500.0)
    offbeat = ((beat_phase + 0.5) % 1.0)
    hat_env = np.exp(-offbeat * 36.0)
    hat = 0.08 * hat_env * hat_noise

    # Warm sunny major pad
    pad_root = np.where(
        bar_idx == 0, 261.63, np.where(bar_idx == 1, 196.00, np.where(bar_idx == 2, 220.00, 174.61))
    ).astype(np.float32)
    pad_third = np.where(
        bar_idx == 0, 329.63, np.where(bar_idx == 1, 246.94, np.where(bar_idx == 2, 261.63, 220.00))
    ).astype(np.float32)
    pad = (
        0.065 * np.sin(2.0 * np.pi * np.cumsum(pad_root) / SR)
        + 0.055 * np.sin(2.0 * np.pi * np.cumsum(pad_third) / SR)
    )

    bed = kick + bass + marimba + hat + pad

    fade_in = min(n // 4, int(0.5 * SR))
    fade_out = min(n // 4, int(1.4 * SR))
    bed[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)
    bed[-fade_out:] *= np.linspace(1.0, 0.0, fade_out, dtype=np.float32)

    peak = float(np.max(np.abs(bed))) or 1.0
    return (bed / peak * 0.72).astype(np.float32)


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
    dur = 0.08
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    env = np.exp(-t * 68.0)
    sig = (0.7 * np.sin(2.0 * np.pi * 1800.0 * t) + 0.3 * np.sin(2.0 * np.pi * 3200.0 * t)) * env
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.65).astype(np.float32)


def sfx_tile_flip() -> np.ndarray:
    """Crisp mechanical TV-board letter tile snap."""
    dur = 0.11
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    env = np.exp(-t * 52.0)
    sig = (
        0.55 * np.sin(2.0 * np.pi * 780.0 * t)
        + 0.45 * np.sin(2.0 * np.pi * 1560.0 * t)
    ) * env
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.62).astype(np.float32)


def sfx_buzzer() -> np.ndarray:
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


def sfx_fanfare() -> np.ndarray:
    """Short bright TV game show correct-answer chord (C5-E5-G5-C6)."""
    dur = 0.90
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    notes = [(523.25, 0.0), (659.25, 0.06), (783.99, 0.12), (1046.50, 0.18)]
    sig = np.zeros(n, dtype=np.float32)
    for freq, delay in notes:
        dt = np.maximum(0.0, t - delay)
        active = (t >= delay).astype(np.float32)
        env = active * np.clip(dt / 0.015, 0.0, 1.0) * np.exp(-dt * 4.2)
        sig += 0.30 * env * np.sin(2.0 * np.pi * freq * dt)
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.72).astype(np.float32)


def sfx_pop() -> np.ndarray:
    """Playful rising pitch pop when advancing to the next wheel letter."""
    dur = 0.16
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    freq = 440.0 + 520.0 * (1.0 - np.exp(-t * 22.0))
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    env = np.clip(t / 0.008, 0.0, 1.0) * np.exp(-t * 24.0)
    sig = np.sin(phase) * env
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.65).astype(np.float32)


def sfx_wrong_funny() -> np.ndarray:
    """Comical descending two-tone TV game show 'bzz-bzz' for wrong answers."""
    dur = 0.56
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    sig = np.zeros(n, dtype=np.float32)
    for start, f1, f2, tone_dur in [(0.0, 260.0, 210.0, 0.22), (0.24, 195.0, 132.0, 0.30)]:
        dt = np.maximum(0.0, t - start)
        active = ((t >= start) & (t < start + tone_dur)).astype(np.float32)
        freq = f1 + (f2 - f1) * np.clip(dt / tone_dur, 0.0, 1.0)
        phase = 2.0 * np.pi * np.cumsum(freq) / SR
        raw = 0.55 * np.sign(np.sin(phase)) + 0.45 * np.sin(phase)
        env = active * np.clip(dt / 0.012, 0.0, 1.0) * np.exp(-dt * 4.8)
        sig += raw * env
    sig = bandpass_fft(sig.astype(np.float32), 110.0, 1450.0)
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.68).astype(np.float32)


def sfx_phone_ring() -> np.ndarray:
    """Classic double-bell metallic Banker phone ring."""
    dur = 0.92
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False, dtype=np.float32)
    sig = np.zeros(n, dtype=np.float32)
    for start, rdur in [(0.0, 0.36), (0.46, 0.40)]:
        dt = np.maximum(0.0, t - start)
        active = ((t >= start) & (t < start + rdur)).astype(np.float32)
        tremolo = 0.55 + 0.45 * np.sin(2.0 * np.pi * 24.0 * dt)
        bell = np.sin(2.0 * np.pi * 1560.0 * dt) + 0.6 * np.sin(2.0 * np.pi * 2340.0 * dt)
        env = active * tremolo * np.clip(dt / 0.01, 0.0, 1.0) * np.exp(-dt * 2.2)
        sig += bell * env
    peak = float(np.max(np.abs(sig))) or 1.0
    return (sig / peak * 0.62).astype(np.float32)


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
    bgm_style = sb.get("bgmStyle", "documentary")

    audio_dir = ep_dir / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)

    if bgm_style == "fun-gameshow":
        bgm = make_fun_gameshow_bgm(total_dur)
    elif bgm_style == "gameshow":
        bgm = make_gameshow_bgm(total_dur)
    else:
        bgm = make_bgm_bed(total_dur)
    bgm_path = audio_dir / "bgm_bed.wav"
    sf.write(str(bgm_path), bgm, SR)

    sfx_track = np.zeros(int(round((total_dur + 1.5) * SR)), dtype=np.float32)
    cursor = 0.0
    for idx, scene in enumerate(scenes):
        scene_dur = float(scene.get("durationSec", 4.0))
        stype = scene.get("type")
        if stype == "ironic-quiz":
            setup_dur = float(scene.get("setupDurSec", scene_dur * 0.44))
            countdown_sec = float(scene.get("countdownSec", 2.2))
            place(sfx_track, sfx_whoosh(seed=50 + idx), max(0.0, cursor - 0.06), gain=0.45)
            for k in range(3):
                place(sfx_track, sfx_tick(), cursor + setup_dur + (k * countdown_sec / 3.0), gain=0.85)
            buzzer_t = cursor + setup_dur + countdown_sec
            place(sfx_track, sfx_buzzer(), buzzer_t, gain=0.78)
            place(sfx_track, sfx_ding(), buzzer_t + 0.85, gain=0.82)
        elif stype == "kelime-oyunu":
            setup_dur = float(scene.get("setupDurSec", scene_dur * 0.42))
            countdown_sec = float(scene.get("countdownSec", 3.0))
            reveal_order = scene.get("revealOrder", [])
            place(sfx_track, sfx_whoosh(seed=60 + idx), max(0.0, cursor - 0.05), gain=0.45)
            for k in range(3):
                place(sfx_track, sfx_tick(), cursor + setup_dur + (k * countdown_sec / 3.0), gain=0.72)
            for r_idx in range(len(reveal_order)):
                t_flip = cursor + setup_dur + ((r_idx + 0.35) / (len(reveal_order) + 0.35)) * countdown_sec
                place(sfx_track, sfx_tile_flip(), t_flip, gain=0.85)
            place(sfx_track, sfx_fanfare(), cursor + setup_dur + countdown_sec, gain=0.80)
        elif stype == "missing-vowels":
            setup_dur = float(scene.get("setupDurSec", scene_dur * 0.42))
            countdown_sec = float(scene.get("countdownSec", 3.0))
            place(sfx_track, sfx_whoosh(seed=70 + idx), max(0.0, cursor - 0.05), gain=0.48)
            for k in range(3):
                place(sfx_track, sfx_tick(), cursor + setup_dur + (k * countdown_sec / 3.0), gain=0.85)
            place(sfx_track, sfx_fanfare(), cursor + setup_dur + countdown_sec, gain=0.80)
        elif stype == "deal-or-trap":
            stage = scene.get("stage", "open-boxes")
            if stage == "banker-offer":
                place(sfx_track, sfx_phone_ring(), cursor + 0.04, gain=0.80)
            else:
                place(sfx_track, sfx_pop(), cursor + 0.02, gain=0.76)
            if scene.get("narrationSetup"):
                setup_dur = float(scene.get("setupDurSec", scene_dur * 0.42))
                countdown_sec = float(scene.get("countdownSec", 1.8))
                for k in range(3):
                    place(sfx_track, sfx_tick(), cursor + setup_dur + (k * countdown_sec / 3.0), gain=0.80)
                reveal_t = cursor + setup_dur + countdown_sec
                if stage == "final-reveal":
                    place(sfx_track, sfx_fanfare(), reveal_t, gain=0.88)
                    place(sfx_track, sfx_ding(), reveal_t + 0.14, gain=0.62)
                else:
                    place(sfx_track, sfx_tile_flip(), reveal_t, gain=0.82)
            elif stage == "final-reveal":
                place(sfx_track, sfx_fanfare(), cursor + 0.4, gain=0.86)
        elif stype == "split-or-steal":
            stage = scene.get("stage", "promise")
            place(sfx_track, sfx_pop(), cursor + 0.02, gain=0.78)
            if scene.get("narrationSetup"):
                setup_dur = float(scene.get("setupDurSec", scene_dur * 0.44))
                countdown_sec = float(scene.get("countdownSec", 1.8))
                for k in range(3):
                    place(sfx_track, sfx_tick(), cursor + setup_dur + (k * countdown_sec / 3.0), gain=0.84)
                reveal_t = cursor + setup_dur + countdown_sec
                if stage == "reveal-a":
                    place(sfx_track, sfx_ding(), reveal_t, gain=0.84)
                elif stage == "reveal-b":
                    place(sfx_track, sfx_wrong_funny(), reveal_t, gain=0.88)
                    place(sfx_track, sfx_sub_boom(), reveal_t, gain=0.78)
        elif stype == "press-one-button":
            place(sfx_track, sfx_pop(), cursor + 0.02, gain=0.80)
            if scene.get("narrationSetup"):
                setup_dur = float(scene.get("setupDurSec", scene_dur * 0.44))
                countdown_sec = float(scene.get("countdownSec", 1.8))
                for k in range(3):
                    place(sfx_track, sfx_tick(), cursor + setup_dur + (k * countdown_sec / 3.0), gain=0.82)
                reveal_t = cursor + setup_dur + countdown_sec
                place(sfx_track, sfx_fanfare(), reveal_t, gain=0.80)
        elif stype == "passaparola-wheel":
            setup_dur = float(scene.get("setupDurSec", scene_dur * 0.42))
            countdown_sec = float(scene.get("countdownSec", 1.8))
            place(sfx_track, sfx_pop(), cursor + 0.02, gain=0.80)
            for k in range(3):
                place(sfx_track, sfx_tick(), cursor + setup_dur + (k * countdown_sec / 3.0), gain=0.82)
            reveal_t = cursor + setup_dur + countdown_sec
            if scene.get("outcome") == "correct":
                place(sfx_track, sfx_fanfare(), reveal_t, gain=0.82)
                place(sfx_track, sfx_ding(), reveal_t + 0.12, gain=0.58)
            else:
                place(sfx_track, sfx_wrong_funny(), reveal_t, gain=0.85)
        elif stype == "lingo-word":
            setup_dur = float(scene.get("setupDurSec", scene_dur * 0.44))
            countdown_sec = float(scene.get("countdownSec", 3.2))
            place(sfx_track, sfx_whoosh(seed=80 + idx), max(0.0, cursor - 0.05), gain=0.42)
            # Rapid tile flip pops for rows 1 & 2
            for row_i in range(len(scene.get("guesses", []))):
                for col_i in range(5):
                    place(sfx_track, sfx_tile_flip(), cursor + (8 + row_i * 24 + col_i * 4) / 30.0, gain=0.48)
            for k in range(3):
                place(sfx_track, sfx_tick(), cursor + setup_dur + (k * countdown_sec / 3.0), gain=0.82)
            place(sfx_track, sfx_fanfare(), cursor + setup_dur + countdown_sec, gain=0.82)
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
    print(f"Generated {bgm_style} sound design: {bgm_path.name}, {sfx_path.name} ({total_dur:.2f}s)")


if __name__ == "__main__":
    main()
