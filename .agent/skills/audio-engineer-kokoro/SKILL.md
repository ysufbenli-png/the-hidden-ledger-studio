---
name: audio-engineer-kokoro
description: Generate commercial-safe English voiceovers (Kokoro-82M / Edge-TTS), millisecond word timestamps (faster-whisper), and broadcast -14 LUFS audio masters via FFmpeg.
---

# Audio Engineer & Voiceover Skill

## 100% Free Audio Stack
1. **Primary TTS:** `Kokoro-82M` (MIT/Apache, natural documentary voices: `am_michael`, `bm_george`).
2. **Fallback TTS:** `edge-tts` (`en-US-AndrewNeural`, free, ultra-reliable on GitHub Actions CPU runners when Kokoro weights/espeak are absent).
3. **Word-Level Alignment:** `faster-whisper` (`base.en`, `compute_type="int8"`, `word_timestamps=True`) produces `timestamps.json` and `captions.srt`.
4. **Broadcast Mastering (FFmpeg):**
   - `highpass=f=80` (remove low rumble)
   - Subtle warmth (`equalizer=f=180:t=q:w=1.2:g=1.5`) & vocal clarity (`equalizer=f=3200:t=q:w=1.5:g=2.0`)
   - Gentle compression (`acompressor=threshold=-18dB:ratio=3:attack=10:release=120`)
   - Optional CC0 background bed mixed at `-20dB` with `sidechaincompress` ducking under narration
   - YouTube loudness target: `loudnorm=I=-14:TP=-1.0:LRA=11`

## Quality Thresholds
- Integrated Loudness: **-14.0 LUFS (±1.0 LU)**
- True Peak: **<= -1.0 dBTP**
- Natural scene breathing gap: **0.20s–0.30s** between scenes
- Never speed up narration past `1.08x` (documentaries lose authority when rushed).
