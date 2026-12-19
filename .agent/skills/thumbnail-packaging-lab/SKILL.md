---
name: thumbnail-packaging-lab
description: Design high-CTR English titles and minimalist documentary thumbnails (3 A/B concepts, <=3 words, mobile squint test).
---

# Thumbnail & Packaging Lab Skill

## Packaging Rule: Title + Thumbnail Are One Unit
Never repeat the exact title text on the thumbnail. The thumbnail poses the visual tension; the title delivers the curiosity payoff.

## Thumbnail Standards (`#0B0F19` + `#F59E0B` / `#EF4444`)
- **Max 3 words** on the image (0–2 words is often strongest).
- **1 focal object** (max 2 contrasting elements) occupying 50%+ of frame.
- **High figure-ground contrast:** bright gold/white/red focal element on deep `#0B0F19` background.
- **Mobile Squint Test:** shrink thumbnail to 160px wide — if text or silhouette isn't readable in 0.5 seconds, simplify it.
- **Connected TV Test:** crisp high-resolution edges, zero visual clutter, no corner clutter in bottom-right (timestamp area).

## Required Output Per Episode (`episodes/<slug>/metadata.json`)
- Primary title + 2 A/B test variants (under 62 characters each so mobile never truncates key words)
- 3 distinct thumbnail concept briefs (Emotional/Trap, Data/Shock, Minimalist Metaphor)
- SEO description with timestamped chapters + primary sources list
- 8–12 tightly relevant tags (no keyword stuffing)
