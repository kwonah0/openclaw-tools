#!/bin/bash
# YouTube 요약 스크립트
# Usage: ./youtube-summarize.sh <youtube_url>

YT_DLP=~/.local/bin/yt-dlp
URL="$1"

if [ -z "$URL" ]; then
    echo "Usage: $0 <youtube_url>"
    exit 1
fi

# Extract video ID
VIDEO_ID=$(echo "$URL" | grep -oP '(?:v=|youtu\.be/)[\w-]+' | sed 's/v=//' | head -1)
if [ -z "$VIDEO_ID" ]; then
    echo "Invalid YouTube URL"
    exit 1
fi

echo "Video ID: $VIDEO_ID"

# Get video info
INFO=$($YT_DLP --skip-download --print "%(title)s|||%(channel)s|||%(duration_string)s|||%(upload_date)s" "$URL" 2>/dev/null)
TITLE=$(echo "$INFO" | cut -d'|' -f1)
CHANNEL=$(echo "$INFO" | cut -d'|' -f4)
DURATION=$(echo "$INFO" | cut -d'|' -f7)

echo "Title: $TITLE"
echo "Channel: $CHANNEL"
echo "Duration: $DURATION"

# Get subtitles (prefer Korean, fallback to auto-generated, then English)
SUBS_FILE="/tmp/yt_subs_${VIDEO_ID}"
$YT_DLP --skip-download --write-sub --write-auto-sub --sub-lang "ko,en" --sub-format "vtt" -o "$SUBS_FILE" "$URL" 2>/dev/null

# Find the subtitle file
SUB_FILE=$(ls ${SUBS_FILE}*.vtt 2>/dev/null | head -1)

if [ -f "$SUB_FILE" ]; then
    echo "Subtitles found: $SUB_FILE"
    # Parse VTT to text with timestamps
    cat "$SUB_FILE"
else
    echo "No subtitles available"
fi
