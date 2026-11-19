#!/usr/bin/env bash
# Turns your raw footage and photos into web-sized files. Needs ffmpeg (macOS: brew install ffmpeg).
# Run from the site folder:
#
#   tools/optimize-media.sh hero  reel.mov                  Hero loop (8s, 1080p, silent) + poster
#   tools/optimize-media.sh card  clip.mov night-run [sec]  Hover preview (4s, 720p, silent) + poster. [sec] = start time
#   tools/optimize-media.sh photo shot.jpg street-01        Full-size (2400px) + thumbnail (900px), WebP
#
# Output lands in assets/media/. Each file stays far below Cloudflare Pages' 25 MiB per-file limit.
# Full-length films should NOT go here. Upload those to YouTube (unlisted is fine) and paste the ID into data-yt.

set -euo pipefail
cd "$(dirname "$0")/.."

command -v ffmpeg >/dev/null || { echo "ffmpeg not found. On a Mac: brew install ffmpeg"; exit 1; }

mode="${1:-}"; in="${2:-}"; name="${3:-}"; start="${4:-0}"
[ -f "$in" ] || { sed -n '2,11p' "$0"; exit 1; }

size() { du -h "$1" | cut -f1; }

case "$mode" in
  hero)
    mkdir -p assets/media/hero
    ffmpeg -y -loglevel error -ss "$start" -i "$in" -t 8 -an \
      -vf "scale='min(1920,iw)':-2:flags=lanczos,fps=30,format=yuv420p" \
      -c:v libx264 -preset slow -crf 26 -profile:v high -movflags +faststart assets/media/hero/loop.mp4
    ffmpeg -y -loglevel error -ss "$start" -i "$in" -frames:v 1 \
      -vf "scale='min(1920,iw)':-2" -c:v libwebp -quality 78 assets/media/hero/poster.webp
    echo "Hero loop:   assets/media/hero/loop.mp4 ($(size assets/media/hero/loop.mp4))"
    echo "Hero poster: assets/media/hero/poster.webp"
    echo "Now set on the <section class=\"hero\">:  data-video=\"assets/media/hero/loop.mp4\" data-poster=\"assets/media/hero/poster.webp\""
    ;;
  card)
    [ -n "$name" ] || { echo "Give the project a short name, e.g. night-run"; exit 1; }
    mkdir -p assets/media/work
    ffmpeg -y -loglevel error -ss "$start" -i "$in" -t 4 -an \
      -vf "scale='min(1280,iw)':-2:flags=lanczos,fps=24,format=yuv420p" \
      -c:v libx264 -preset slow -crf 29 -profile:v high -movflags +faststart "assets/media/work/$name-preview.mp4"
    ffmpeg -y -loglevel error -ss "$start" -i "$in" -frames:v 1 \
      -vf "scale='min(1600,iw)':-2" -c:v libwebp -quality 80 "assets/media/work/$name.webp"
    echo "Preview: assets/media/work/$name-preview.mp4 ($(size "assets/media/work/$name-preview.mp4"))"
    echo "Poster:  assets/media/work/$name.webp"
    echo "Set on the card:  data-poster=\"assets/media/work/$name.webp\" data-preview=\"assets/media/work/$name-preview.mp4\""
    ;;
  photo)
    [ -n "$name" ] || { echo "Give the photo a short name, e.g. street-01"; exit 1; }
    mkdir -p assets/media/stills
    ffmpeg -y -loglevel error -i "$in" -vf "scale='min(2400,iw)':-2:flags=lanczos" -c:v libwebp -quality 82 "assets/media/stills/$name-full.webp"
    ffmpeg -y -loglevel error -i "$in" -vf "scale='min(900,iw)':-2:flags=lanczos" -c:v libwebp -quality 78 "assets/media/stills/$name.webp"
    echo "Full:  assets/media/stills/$name-full.webp ($(size "assets/media/stills/$name-full.webp"))"
    echo "Thumb: assets/media/stills/$name.webp ($(size "assets/media/stills/$name.webp"))"
    echo "Set on the still:  data-poster=\"assets/media/stills/$name.webp\" data-full=\"assets/media/stills/$name-full.webp\""
    ;;
  *)
    sed -n '2,11p' "$0"; exit 1 ;;
esac
