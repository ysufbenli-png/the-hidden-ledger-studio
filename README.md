# The Hidden Ledger — Open-Source Documentary Studio

%100 ücretsiz, açık kaynak ve **GitHub Actions** üzerinde bulutta render alan İngilizce YouTube belgesel üretim stüdyosu.

**Kanal Konsepti:** *Money · Tech · Hidden Systems* (PolyMatter, Vox, MagnatesMedia ve Fern kalitesinde koyu temalı veri/harita/kurgu belgeselleri).

---

## Architecture / Mimari

```text
Research & Outlier (yt-dlp / MCP)
   └── Script & Storyboard (Claude CLI + .agent/skills/)
          └── Kokoro-82M / Edge-TTS Voiceover (pipeline/tts_generate.py)
                 └── faster-whisper Word Sync (pipeline/align_whisper.py)
                        └── FFmpeg -14 LUFS Mastering (pipeline/master_audio.py)
                               └── GitHub Actions Remotion Render (render-short / render-longform)
                                      └── Automated QA & Benchmark Report (pipeline/qa_inspect.py)
```

## Directory Structure

- `.github/workflows/` — `qa-validate.yml`, `render-short.yml`, `render-longform.yml`
- `.agent/skills/` — 8 modular `SKILL.md` playbooks for research, scripting, storyboarding, Remotion, audio, thumbnails, QA critic, and channel ops
- `studio/` — Remotion + TypeScript documentary engine (`d3-geo`, `world-atlas`, Zod schema, spring motion components)
- `pipeline/` — Python audio synthesis, Whisper alignment, FFmpeg `-14 LUFS` mastering, and automated QA inspector
- `episodes/` — Episode storyboards, metadata, and A/B packaging briefs

## 100% Free Stack ($0/month)

| Layer | Tool | License / Cost |
|---|---|---|
| Cloud Render | GitHub Actions (`ubuntu-latest`) | Unlimited free minutes (public repo) |
| Motion Graphics | Remotion + React + TypeScript | Free open-source workflow |
| Maps & Charts | `d3-geo` + `world-atlas` + SVG | Free / ISC |
| English TTS | Kokoro-82M (primary) / `edge-tts` (fallback) | MIT/Apache / Free |
| Word Timestamps | `faster-whisper` (`base.en`, CPU `int8`) | MIT |
| Audio Mastering | FFmpeg (`loudnorm -14 LUFS`, EQ, compressor) | LGPL/GPL |
| QA & Benchmarks | FFprobe + `ebur128` + `blackdetect` + keyframes | Free |

## Quick Start

### 1. Validate Locally
```bash
cd studio
npm ci
npm run typecheck
npm run validate
```

### 2. Render in the Cloud (GitHub Actions)
```bash
# 9:16 Viral Short
gh workflow run render-short.yml -f episode_path=episodes/ep01-free-apps-trap/short-01

# 16:9 Long-form Documentary (parallel matrix chunk render)
gh workflow run render-longform.yml -f episode_path=episodes/ep01-free-apps-trap/longform
```

Rendered `.mp4`, `captions.srt`, keyframe PNGs, and `qa-report.md` are uploaded directly as downloadable **GitHub Actions Artifacts**.
