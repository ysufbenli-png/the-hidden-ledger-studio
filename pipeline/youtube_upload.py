#!/usr/bin/env python3
"""
Official YouTube Data API v3 Uploader for The Hidden Ledger.
Uses local OAuth 2.0 Desktop flow (client_secret.json -> token.json).
Both files are strictly gitignored and NEVER committed.

Examples:
  # 1. First-time OAuth connection test
  python pipeline/youtube_upload.py --auth-only

  # 2. Upload a Short with metadata & captions
  python pipeline/youtube_upload.py \
    --video out/q01-corporate-dictionary-01/studio/out/q01-corporate-dictionary-01.mp4 \
    --metadata shorts/q01-corporate-dictionary-01/metadata.json \
    --captions out/q01-corporate-dictionary-01/shorts/q01-corporate-dictionary-01/captions.srt \
    --privacy private

  # 3. Upload a Long-form documentary with thumbnail & captions
  python pipeline/youtube_upload.py \
    --video out/ep02/studio/out/longform.mp4 \
    --metadata episodes/ep02-asml-chip-monopoly/metadata.json \
    --episode-key longform \
    --thumbnail out/ep02/thumbnail.jpg \
    --captions out/ep02/captions.srt \
    --privacy private
"""

import argparse
import json
import sys
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.force-ssl",
    "https://www.googleapis.com/auth/youtube.readonly",
]

REPO_ROOT = Path(__file__).resolve().parent.parent
CLIENT_SECRET = REPO_ROOT / "client_secret.json"
TOKEN_FILE = REPO_ROOT / "token.json"


def get_youtube_client():
    creds = None
    if TOKEN_FILE.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not CLIENT_SECRET.exists():
                print(f"ERROR: Missing {CLIENT_SECRET}", file=sys.stderr)
                sys.exit(1)
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET), SCOPES)
            creds = flow.run_local_server(port=0, prompt="consent")
        TOKEN_FILE.write_text(creds.to_json(), encoding="utf-8")

    return build("youtube", "v3", credentials=creds)


def load_metadata(meta_path: Path, episode_key: str) -> dict:
    raw = json.loads(meta_path.read_text(encoding="utf-8"))
    if episode_key and episode_key in raw and isinstance(raw[episode_key], dict):
        data = raw[episode_key]
    else:
        data = raw
    return {
        "title": data.get("primaryTitle") or data.get("title") or "The Hidden Ledger",
        "description": data.get("description", ""),
        "tags": data.get("tags", []),
    }


def upload_captions(youtube, video_id: str, srt_path: Path) -> None:
    media = MediaFileUpload(str(srt_path), mimetype="application/x-subrip", resumable=False)
    youtube.captions().insert(
        part="snippet",
        body={
            "snippet": {
                "videoId": video_id,
                "language": "en",
                "name": "English",
                "isDraft": False,
            }
        },
        media_body=media,
    ).execute()
    print(f"Uploaded captions: {srt_path.name}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--auth-only", action="store_true", help="Authenticate and verify channel info only")
    parser.add_argument("--video", help="Path to MP4 file")
    parser.add_argument("--metadata", help="Path to metadata.json")
    parser.add_argument("--episode-key", default="", help="Optional key inside metadata.json (e.g., longform)")
    parser.add_argument("--thumbnail", default="", help="Optional path to JPG/PNG thumbnail")
    parser.add_argument("--captions", default="", help="Optional path to .srt captions")
    parser.add_argument("--privacy", default="private", choices=["private", "unlisted", "public"])
    parser.add_argument("--category-id", default="27", help="27 = Education, 28 = Science & Tech")
    args = parser.parse_args()

    youtube = get_youtube_client()

    ch_resp = youtube.channels().list(part="snippet,statistics", mine=True).execute()
    items = ch_resp.get("items", [])
    if not items:
        print("WARNING: No YouTube channel found on the authenticated account.")
    else:
        ch = items[0]
        print(
            f"AUTH_OK | Channel: {ch['snippet']['title']} | ID: {ch['id']} | "
            f"Subs: {ch['statistics'].get('subscriberCount', 0)} | "
            f"Videos: {ch['statistics'].get('videoCount', 0)}"
        )

    if args.auth_only:
        return

    if not args.video or not args.metadata:
        print("ERROR: --video and --metadata are required unless using --auth-only.", file=sys.stderr)
        sys.exit(1)

    video_path = Path(args.video).resolve()
    meta_path = Path(args.metadata).resolve()
    if not video_path.exists() or not meta_path.exists():
        print("ERROR: Video or metadata file not found.", file=sys.stderr)
        sys.exit(1)

    meta = load_metadata(meta_path, args.episode_key)
    body = {
        "snippet": {
            "title": meta["title"][:100],
            "description": meta["description"][:5000],
            "tags": meta["tags"][:15],
            "categoryId": args.category_id,
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": {
            "privacyStatus": args.privacy,
            "selfDeclaredMadeForKids": False,
        },
    }

    media = MediaFileUpload(str(video_path), chunksize=8 * 1024 * 1024, resumable=True, mimetype="video/mp4")
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)

    print(f"Uploading {video_path.name} ({meta['title']}) as {args.privacy}...")
    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            print(f"  Upload progress: {int(status.progress() * 100)}%")

    video_id = response["id"]
    print(f"UPLOAD_OK | Video ID: {video_id} | URL: https://youtu.be/{video_id}")

    if args.thumbnail:
        thumb = Path(args.thumbnail).resolve()
        if thumb.exists():
            try:
                youtube.thumbnails().set(
                    videoId=video_id,
                    media_body=MediaFileUpload(str(thumb)),
                ).execute()
                print(f"Uploaded thumbnail: {thumb.name}")
            except Exception as exc:
                print(f"WARN: Thumbnail upload skipped ({exc})")

    if args.captions:
        srt = Path(args.captions).resolve()
        if srt.exists():
            try:
                upload_captions(youtube, video_id, srt)
            except Exception as exc:
                print(f"WARN: Captions upload skipped ({exc})")


if __name__ == "__main__":
    main()
