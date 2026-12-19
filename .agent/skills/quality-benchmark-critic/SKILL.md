---
name: quality-benchmark-critic
description: Score every rendered video (0–100) against PolyMatter, Vox, MagnatesMedia, and Fern standards before approving upload.
---

# Quality Benchmark Critic Skill

## Mandatory Passing Score: **85 / 100**
Any video scoring below **85** must NOT be published. Identify the weak timestamps, revise `storyboard.json` or Remotion components, and re-render.

## Scoring Rubric (100 Points Total)

| Category | Max Pts | Criteria vs. Reference Channels |
|---|---|---|
| **Hook & First 5 Seconds** | 20 | Immediate visual motion at frame 0, zero filler intro, compelling open loop within 3 seconds. |
| **Visual Pacing & Variety** | 20 | Every scene 3–6s, no consecutive duplicate layouts, purposeful transitions, zero black/frozen frames. |
| **Data, Maps & Originality** | 20 | Real cited data (`Source: ...`), custom animated SVG/d3-geo graphics, 100% YPP-safe original visuals. |
| **Typography, Color & Safe Zones** | 15 | Strict `#0B0F19` / `#F59E0B` palette, crisp readability on mobile & TV, Shorts overlays unobstructed. |
| **Audio Loudness & Sync** | 15 | Natural voiceover pacing, accurate Whisper word-sync captions, `-14 LUFS (±1.0)`, `<= -1.0 dBTP`. |
| **Packaging & Funnel Alignment** | 10 | Strong title/thumbnail contrast, clear link/bridge between Shorts and companion Long-form video. |

## Automated Checks (`pipeline/qa_inspect.py`)
Every GitHub Actions render automatically inspects:
1. Video stream codec, resolution, fps, and duration (`ffprobe`)
2. Integrated loudness & true peak (`ffmpeg ebur128`)
3. Black frame detection (`ffmpeg blackdetect`)
4. Keyframe PNG extraction (`0s`, `3s`, `10s`, `50%`, `85%`) for visual review
5. Generated `qa-report.md` summarizing pass/fail status
