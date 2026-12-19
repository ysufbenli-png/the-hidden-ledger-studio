---
name: remotion-documentary-kit
description: Design tokens, motion physics, safe zones, and component engineering rules for The Hidden Ledger Remotion studio.
---

# Remotion Documentary Kit Skill

## Design System Tokens (`studio/src/theme/tokens.ts`)
- Background: `#0B0F19` (Deep Navy) + subtle vignette + animated blueprint grid + low-opacity film grain
- Surface Card: `#111827` with `rgba(248, 250, 252, 0.08)` border
- Primary Accent: `#F59E0B` (Metallic Gold — money, highlights, key insights)
- Secondary Accent: `#38BDF8` (Signal Blue — tech, data, geography)
- Alert/Trap: `#EF4444` (Losses, manipulation, dark patterns)
- Positive/Scale: `#10B981` (Growth, revenue, scale)

## Motion Physics Standards
- Never use raw linear opacity cuts without depth. Every element enters with Remotion `spring({ damping: 14, stiffness: 120, mass: 0.9 })` or smooth `interpolate(..., { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })`.
- Apply subtle continuous camera drift (`scale: 1.0 -> 1.035` or gentle vertical drift) inside `SceneWrapper` so even holding frames feel alive like After Effects documentaries.
- Respect Shorts (`9:16`) safe zones: keep critical text above `bottom: 340px` (avoids YouTube Shorts title/button overlay) and below `top: 140px`.

## Technical Rules
- Keep Remotion components pure/deterministic relative to `useCurrentFrame()`. Never use `Math.random()` or `Date.now()`.
- Keep JSON imports type-safe (`resolveJsonModule: true`).
- Gate `<Audio src={staticFile(...)} />` behind a truthy prop (`audioFile`) so `npx remotion still` works cleanly before audio generation.
- Always run `npm run typecheck` before pushing any component changes.
