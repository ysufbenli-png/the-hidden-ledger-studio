#!/usr/bin/env python3
"""
Outlier Topic Miner using the official free YouTube Data API v3 key (.env: YOUTUBE_API_KEY).
Scans benchmark documentary channels, computes each video's Outlier Score
(views / median views of last N uploads), and surfaces breakout ideas.
"""

import argparse
import os
import statistics
import sys
from pathlib import Path

from dotenv import load_dotenv
from googleapiclient.discovery import build

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_HANDLES = ["@PolyMatter", "@MagnatesMedia", "@WendoverProductions", "@Vox"]


def main() -> None:
    load_dotenv(REPO_ROOT / ".env")
    api_key = os.getenv("YOUTUBE_API_KEY", "").strip()
    if not api_key:
        print("ERROR: Missing YOUTUBE_API_KEY in .env", file=sys.stderr)
        sys.exit(1)

    parser = argparse.ArgumentParser()
    parser.add_argument("--handles", nargs="+", default=DEFAULT_HANDLES)
    parser.add_argument("--limit", type=int, default=20, help="Recent videos per channel")
    parser.add_argument("--top", type=int, default=12, help="Top outliers to print")
    args = parser.parse_args()

    youtube = build("youtube", "v3", developerKey=api_key)
    outliers: list[dict] = []

    for handle in args.handles:
        clean_handle = handle if handle.startswith("@") else f"@{handle}"
        ch_resp = youtube.channels().list(
            part="snippet,contentDetails",
            forHandle=clean_handle.lstrip("@"),
        ).execute()
        items = ch_resp.get("items", [])
        if not items:
            print(f"WARN: Handle not found: {clean_handle}")
            continue

        ch = items[0]
        ch_title = ch["snippet"]["title"]
        uploads_id = ch["contentDetails"]["relatedPlaylists"]["uploads"]

        pl_resp = youtube.playlistItems().list(
            part="contentDetails",
            playlistId=uploads_id,
            maxResults=min(args.limit, 50),
        ).execute()
        video_ids = [it["contentDetails"]["videoId"] for it in pl_resp.get("items", [])]
        if not video_ids:
            continue

        v_resp = youtube.videos().list(
            part="snippet,statistics",
            id=",".join(video_ids),
        ).execute()
        videos = v_resp.get("items", [])
        views_list = [int(v["statistics"].get("viewCount", 0)) for v in videos]
        if not views_list:
            continue
        median_views = max(1, int(statistics.median(views_list)))

        for v in videos:
            views = int(v["statistics"].get("viewCount", 0))
            score = round(views / median_views, 2)
            outliers.append(
                {
                    "channel": ch_title,
                    "title": v["snippet"]["title"],
                    "views": views,
                    "median": median_views,
                    "score": score,
                    "url": f"https://youtu.be/{v['id']}",
                }
            )

    outliers.sort(key=lambda x: x["score"], reverse=True)
    print(f"\nTop {args.top} Outlier Videos (views / channel median):\n")
    for rank, o in enumerate(outliers[: args.top], start=1):
        print(
            f"{rank:2d}. [{o['score']:.2f}x] {o['channel']} — {o['title']}\n"
            f"    Views: {o['views']:,} (median {o['median']:,}) | {o['url']}"
        )


if __name__ == "__main__":
    main()
