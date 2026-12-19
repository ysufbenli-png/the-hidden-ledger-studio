---
name: visual-director-storyboard
description: Convert a finished script into a strict, frame-accurate storyboard.json for The Hidden Ledger Remotion documentary engine.
---

# Visual Director & Storyboard Skill

## The Golden Pacing Law
- **Shorts (9:16):** Change visual scene or major graphic beat every **3.0 to 5.0 seconds**. Zero static holds > 5.5s.
- **Long-form (16:9):** Change visual scene every **4.0 to 6.5 seconds** (or introduce mid-scene reveals, highlights, or zoom shifts).

## Available Remotion Scene Types (`studio/src/schemas/storyboard.ts`)
Vary consecutive scene types — **never put two identical scene types back-to-back** unless telling a deliberate A→B progression.

1. `hook-title` — Dramatic cold-open headline, optional kicker badge, gold accent rule.
2. `kinetic-stat` — Count-up hero number (`$142B`, `95%`, `3 sec`) + context subtitle + optional comparison bar.
3. `animated-chart` — Animated SVG `bar` or `line` chart with source label and callout badge.
4. `world-map` — Dark `d3-geo` world map highlighting ISO numeric country codes (e.g., `"840"` USA, `"826"` UK, `"528"` Netherlands) + pulsing coordinates + label.
5. `newspaper-quote` — Editorial quote clipping with animated gold highlighter sweep over `highlightText` + publication masthead.
6. `phone-mockup` — Sleek dark-mode smartphone screen showing app UI, pricing tiers, countdown timer, or dark-pattern alert.
7. `chapter-card` — Cinematic Act divider (`ACT I`, `ACT II`, `ACT III`) with expanding gold line.
8. `split-compare` — Side-by-side comparison (`What You Think` vs. `How It Actually Works`).

## Quality Checklist Before Running Validation
- Every scene includes concise `narration` text matching the script.
- Every data scene (`kinetic-stat`, `animated-chart`, `newspaper-quote`) includes `source` attribution.
- Keep on-screen text short: headlines <= 8 words, subtitles <= 14 words.
- Always run `cd studio && npm run validate` to enforce Zod schema and pacing limits.
