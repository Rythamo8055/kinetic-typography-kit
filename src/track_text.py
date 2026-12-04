#!/usr/bin/env python3
"""
Track a point in a video and render a text tag that follows it.

The output is a full-frame ProRes 4444 with alpha, ready for `kt stack`
(as a front layer) or `kt composite`. Tracking uses OpenCV Lucas-Kanade
optical flow, with median + EMA smoothing.

Requirements: python3, opencv-python, numpy, pillow.
"""

import argparse
import json
import math
import os
import statistics
import subprocess
import sys
from collections import deque
from pathlib import Path

try:
    import cv2
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont
except Exception as exc:
    print(
        "Missing Python dependencies for tracking.\n"
        "Install them with:\n"
        "  python3 -m pip install opencv-python numpy pillow\n"
        f"\nOriginal error: {exc}",
        file=sys.stderr,
    )
    sys.exit(1)


def die(message):
    print(message, file=sys.stderr)
    sys.exit(1)


def parse_color(value):
    value = value.strip().lstrip("#")
    if len(value) == 3:
        value = "".join(c * 2 for c in value)
    if len(value) != 6:
        die("color must be #RGB or #RRGGBB")
    return tuple(int(value[i:i + 2], 16) for i in (0, 2, 4))


def default_font():
    root = Path(__file__).resolve().parent.parent
    return str(root / "assets" / "Anton-Regular.ttf")


def main():
    parser = argparse.ArgumentParser(description="Tracked text tag for video")
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True, help=".mov ProRes 4444 alpha")
    parser.add_argument("--text", default="TRACK")
    parser.add_argument("--x", type=float, required=True, help="track point x in output pixels")
    parser.add_argument("--y", type=float, required=True, help="track point y in output pixels")
    parser.add_argument("--width", type=int, default=1280)
    parser.add_argument("--height", type=int, default=720)
    parser.add_argument("--fps", type=float, default=30)
    parser.add_argument("--start", type=float, default=0)
    parser.add_argument("--duration", type=float, default=5)
    parser.add_argument("--size", type=int, default=56)
    parser.add_argument("--font", default=default_font())
    parser.add_argument("--color", default="#F2EFE4")
    parser.add_argument("--offset-x", type=float, default=-150)
    parser.add_argument("--offset-y", type=float, default=-80)
    parser.add_argument("--smooth", type=float, default=0.55, help="0..0.95, higher = smoother")
    parser.add_argument("--no-leader", action="store_true", help="hide the dot and leader line")
    parser.add_argument("--preview", help="optional PNG of the first text frame")
    parser.add_argument("--json", help="optional JSON of tracked positions")
    args = parser.parse_args()

    src = Path(args.input)
    out = Path(args.output)
    if not src.exists():
        die(f"input not found: {src}")
    if out.suffix.lower() != ".mov":
        die("output must be a .mov (ProRes 4444 alpha)")
    if args.width <= 0 or args.height <= 0:
        die("width and height must be positive")
    if args.duration <= 0 or args.fps <= 0:
        die("duration and fps must be positive")
    if not Path(args.font).exists():
        die(f"font not found: {args.font}")

    width, height = args.width, args.height
    fps = float(args.fps)
    total = int(round(args.duration * fps))
    color = parse_color(args.color)
    rgba = (*color, 255)

    cap = cv2.VideoCapture(str(src))
    if not cap.isOpened():
        die(f"could not open video: {src}")

    source_fps = cap.get(cv2.CAP_PROP_FPS) or fps
    if args.start > 0:
        for _ in range(int(round(args.start * source_fps))):
            cap.read()

    ok, frame = cap.read()
    if not ok:
        die("could not read the first frame")
    frame = cv2.resize(frame, (width, height), interpolation=cv2.INTER_AREA)
    prev_gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

    x = max(0.0, min(float(width - 1), float(args.x)))
    y = max(0.0, min(float(height - 1), float(args.y)))
    point = np.array([[[x, y]]], dtype=np.float32)
    raw_x, raw_y = x, y
    smooth_x, smooth_y = x, y
    history_x = deque([x], maxlen=5)
    history_y = deque([y], maxlen=5)

    font = ImageFont.truetype(args.font, args.size)
    anchor = "rm" if args.offset_x < 0 else "lm"
    smooth = max(0.0, min(0.95, args.smooth))

    out.parent.mkdir(parents=True, exist_ok=True)
    proc = subprocess.Popen(
        [
            os.environ.get("FFMPEG_PATH", "ffmpeg"), "-y", "-loglevel", "error",
            "-f", "rawvideo", "-pix_fmt", "rgba",
            "-s", f"{width}x{height}", "-r", str(fps), "-i", "-",
            "-c:v", "prores_ks", "-profile:v", "4444",
            "-pix_fmt", "yuva444p10le", "-vendor", "apl0", "-an", str(out),
        ],
        stdin=subprocess.PIPE,
    )

    points = []
    written = 0
    try:
        for i in range(total):
            if i > 0:
                ok, frame = cap.read()
                if not ok:
                    break
                frame = cv2.resize(frame, (width, height), interpolation=cv2.INTER_AREA)

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            if i > 0:
                nxt, status, _ = cv2.calcOpticalFlowPyrLK(
                    prev_gray, gray, point, None,
                    winSize=(31, 31), maxLevel=4,
                    criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01),
                )
                if nxt is not None and status is not None and status[0][0] == 1:
                    nx, ny = nxt[0][0]
                    if math.hypot(nx - raw_x, ny - raw_y) < 80:
                        raw_x, raw_y = float(nx), float(ny)
                    point = np.array([[[raw_x, raw_y]]], dtype=np.float32)
                prev_gray = gray

            history_x.append(raw_x)
            history_y.append(raw_y)
            mx = statistics.median(history_x)
            my = statistics.median(history_y)
            smooth_x = smooth * smooth_x + (1.0 - smooth) * mx
            smooth_y = smooth * smooth_y + (1.0 - smooth) * my

            px = max(0, min(width - 1, int(round(smooth_x))))
            py = max(0, min(height - 1, int(round(smooth_y))))
            tx = px + args.offset_x
            ty = py + args.offset_y
            tx = max(args.size * 0.5, min(width - args.size * 0.5, tx))
            ty = max(args.size * 0.7, min(height - args.size * 0.7, ty))

            img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
            draw = ImageDraw.Draw(img)
            if not args.no_leader:
                draw.line([(px, py), (tx, ty)], fill=(*color, 190), width=2)
                draw.ellipse([px - 7, py - 7, px + 7, py + 7], outline=(*color, 220), width=2)
                draw.ellipse([px - 3, py - 3, px + 3, py + 3], fill=rgba)

            draw.text(
                (tx, ty), args.text, font=font, fill=rgba,
                anchor=anchor, stroke_width=2, stroke_fill=(0, 0, 0, 190),
            )

            if i == 0 and args.preview:
                Path(args.preview).parent.mkdir(parents=True, exist_ok=True)
                img.save(args.preview)
            if args.json:
                points.append({"frame": i, "x": round(px, 2), "y": round(py, 2)})

            proc.stdin.write(img.tobytes())
            written += 1
            if written % 30 == 0 or written == total:
                print(f"{written}/{total} frames", file=sys.stderr)
    finally:
        cap.release()
        if proc.stdin:
            proc.stdin.close()
        code = proc.wait()

    if code != 0:
        die(f"ffmpeg exited with code {code}")
    if written == 0:
        die("no frames written")
    if args.json:
        Path(args.json).parent.mkdir(parents=True, exist_ok=True)
        Path(args.json).write_text(json.dumps({"fps": fps, "points": points}, indent=2))
    print(f"Wrote {written} tracked text frames @ {fps:g}fps -> {out}", file=sys.stderr)


if __name__ == "__main__":
    main()
