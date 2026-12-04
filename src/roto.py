#!/usr/bin/env python3
"""
Make a person matte from a video with MediaPipe Selfie Multiclass.

Output is a grayscale H.264 video: white = person, black = background.
Use it with `kt behind` (text behind subject) or any alpha/merge filter.

First run downloads a ~8 MB model to ~/.cache/kt/.
Requirements: python3, mediapipe, opencv-python, numpy.
"""

import argparse
import os
import subprocess
import sys
import urllib.request
from pathlib import Path

MODEL_URL = (
    "https://storage.googleapis.com/mediapipe-models/image_segmenter/"
    "selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite"
)


def die(message):
    print(message, file=sys.stderr)
    sys.exit(1)


def load_deps():
    try:
        import cv2
        import numpy as np
        import mediapipe as mp
        from mediapipe.tasks import python as mp_python
        from mediapipe.tasks.python import vision
    except Exception as exc:
        die(
            "Missing Python dependencies for roto.\n"
            "Install them with:\n"
            "  python3 -m pip install mediapipe opencv-python numpy\n"
            f"\nOriginal error: {exc}"
        )
    return cv2, np, mp, mp_python, vision


def ensure_model(model_path):
    if model_path:
        if not Path(model_path).exists():
            die(f"model not found: {model_path}")
        return model_path

    cache = Path(os.environ.get("KT_CACHE", Path.home() / ".cache" / "kt"))
    cache.mkdir(parents=True, exist_ok=True)
    target = cache / "selfie_multiclass_256x256.tflite"
    if target.exists() and target.stat().st_size > 1_000_000:
        return str(target)

    print(f"Downloading selfie model to {target} ...", file=sys.stderr)
    tmp = target.with_suffix(".part")
    with urllib.request.urlopen(MODEL_URL, timeout=180) as response, open(tmp, "wb") as out:
        while True:
            chunk = response.read(1024 * 256)
            if not chunk:
                break
            out.write(chunk)
    tmp.replace(target)
    return str(target)


def encoder_args(ffmpeg):
    probe = subprocess.run(
        [ffmpeg, "-hide_banner", "-encoders"],
        capture_output=True,
        text=True,
    )
    text = f"{probe.stdout}\n{probe.stderr}"
    if "libx264" in text:
        return ["-c:v", "libx264", "-preset", "veryfast", "-crf", "12"]
    if "libopenh264" in text:
        return ["-c:v", "libopenh264", "-b:v", "8M"]
    return ["-c:v", "mpeg4", "-q:v", "2"]


def main():
    parser = argparse.ArgumentParser(description="Person matte from a video (MediaPipe)")
    parser.add_argument("--input", required=True, help="source video")
    parser.add_argument("--output", required=True, help="grayscale matte video (.mp4/.mov)")
    parser.add_argument("--width", type=int, default=1280)
    parser.add_argument("--height", type=int, default=720)
    parser.add_argument("--fps", type=float, default=30)
    parser.add_argument("--start", type=float, default=0)
    parser.add_argument("--duration", type=float, default=5)
    parser.add_argument("--model", help="optional path to selfie_multiclass .tflite")
    parser.add_argument("--soft", type=float, default=0.02, help="edge threshold, 0..0.5")
    parser.add_argument("--preview", help="optional PNG path for the first matte frame")
    args = parser.parse_args()

    cv2, np, mp, mp_python, vision = load_deps()

    src = Path(args.input)
    if not src.exists():
        die(f"input not found: {src}")
    if args.width <= 0 or args.height <= 0:
        die("width and height must be positive")
    if args.duration <= 0:
        die("duration must be positive")

    width, height = args.width, args.height
    fps = float(args.fps)
    total = int(round(args.duration * fps))

    cap = cv2.VideoCapture(str(src))
    if not cap.isOpened():
        die(f"could not open video: {src}")

    source_fps = cap.get(cv2.CAP_PROP_FPS) or fps
    if args.start > 0:
        for _ in range(int(round(args.start * source_fps))):
            cap.read()

    ffmpeg = os.environ.get("FFMPEG_PATH", "ffmpeg")
    out = Path(args.output)
    out.parent.mkdir(parents=True, exist_ok=True)

    cmd = [
        ffmpeg, "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "gray",
        "-s", f"{width}x{height}", "-r", str(fps), "-i", "-",
        *encoder_args(ffmpeg),
        "-pix_fmt", "yuv420p", "-an", str(out),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    base_options = mp_python.BaseOptions(model_asset_path=ensure_model(args.model))
    options = vision.ImageSegmenterOptions(
        base_options=base_options,
        running_mode=vision.RunningMode.VIDEO,
        output_confidence_masks=True,
        output_category_mask=False,
    )
    segmenter = vision.ImageSegmenter.create_from_options(options)

    soft = max(0.0, min(0.5, args.soft))
    written = 0
    try:
        for i in range(total):
            ok, frame = cap.read()
            if not ok:
                break
            frame = cv2.resize(frame, (width, height), interpolation=cv2.INTER_AREA)
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
            result = segmenter.segment_for_video(image, int(round(i * 1000.0 / fps)))

            # Class 0 is background. Everything else is hair / skin / clothes.
            background = result.confidence_masks[0].numpy_view()
            person = np.clip(1.0 - background, 0.0, 1.0)
            person = np.clip((person - soft) / max(1e-6, 1.0 - soft), 0.0, 1.0)
            mask = (person * 255.0).astype(np.uint8)
            mask = cv2.GaussianBlur(mask, (3, 3), 0)

            if i == 0 and args.preview:
                Path(args.preview).parent.mkdir(parents=True, exist_ok=True)
                cv2.imwrite(args.preview, mask)

            proc.stdin.write(mask.tobytes())
            written += 1
            if written % 30 == 0 or written == total:
                print(f"{written}/{total} frames", file=sys.stderr)
    finally:
        segmenter.close()
        cap.release()
        if proc.stdin:
            proc.stdin.close()
        code = proc.wait()

    if code != 0:
        die(f"ffmpeg exited with code {code}")
    if written == 0:
        die("no frames written")
    print(f"Wrote {written} matte frames @ {fps:g}fps -> {out}", file=sys.stderr)


if __name__ == "__main__":
    main()
