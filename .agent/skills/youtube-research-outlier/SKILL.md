---
name: youtube-research-outlier
description: Find high-RPM, low-competition outlier topics and packaging angles for The Hidden Ledger using free open-source tools (yt-dlp, YouTube Data API v3, MCP).
---

# YouTube Research & Outlier Mining Skill

## Goal
Identify proven video topics in **money, technology, business, and hidden modern systems** where small/mid-size channels achieved **5x or higher views than their channel average** (Outlier Score >= 5.0).

## Reference Channels to Benchmark
- **PolyMatter** (systems, geopolitics, economics, tech supply chains)
- **Vox** (visual explainers, design/policy/hidden mechanics)
- **MagnatesMedia** (dramatic business stories, empires & collapses)
- **Fern** (dark atmospheric mini-documentaries, pacing & curiosity)
- **Wendover Productions** (logistics, airports, hidden infrastructure)

## Free Tool Workflow
1. Pull recent video metadata (titles, views, durations, upload dates) from target channels with `yt-dlp`:
   ```bash
   yt-dlp --flat-playlist --dump-json "https://www.youtube.com/@PolyMatter/videos" > research_raw.jsonl
   ```
2. Calculate each video's **Outlier Score**: `video_views / median_channel_views_last_20`.
3. Filter to **Outlier Score >= 3.0** (strong) and **>= 5.0** (breakout).
4. Extract top 50 comments from breakout videos to identify unanswered viewer questions ("I wish they explained...", "Nobody talks about...").
5. Verify Tier-1 English advertiser appeal (US/UK/CA/AU audiences). Prioritize topics intersecting **Money + Tech + Everyday Mystery**.

## Output Deliverable (`episodes/<slug>/research.md`)
- Selected topic + why it passes the Outlier test
- 3 competing videos & what they missed (our differentiation angle)
- Verified facts & primary sources (URLs/reports to cite on screen as `Source: ...`)
- 3 high-CTR title hypotheses + 1 companion Short angle
