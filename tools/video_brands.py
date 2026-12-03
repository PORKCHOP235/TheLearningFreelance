"""Scan client videos for brand names (RapidOCR on frames at 2 fps) and write a review sheet per video.
Run: python tools/video_brands.py <out_dir> <video> [<video> ...]
Writes <out_dir>/<slug>.json (flagged boxes per time) and <slug>.png (1 fps contact sheet, red = flagged)."""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw

from brand_blur import BRANDS, ocr

FPS = 2


def slug(p):
    return re.sub(r"[^a-z0-9]+", "-", Path(p).stem.lower()).strip("-")


def scan(video, out_dir):
    out_dir = Path(out_dir); out_dir.mkdir(parents=True, exist_ok=True)
    s = slug(video)
    with tempfile.TemporaryDirectory() as td:
        subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vf", f"fps={FPS},scale='if(gt(iw,ih),960,540)':-2", f"{td}/f%04d.png"], check=True)
        frames = sorted(Path(td).glob("f*.png"))
        hits, thumbs = [], []
        for i, f in enumerate(frames):
            t = i / FPS
            res, _ = ocr()(str(f))
            im = Image.open(f).convert("RGB"); w, h = im.size
            found = []
            for box, text, score in res or []:
                xs = [p[0] for p in box]; ys = [p[1] for p in box]
                frac = [min(xs) / w, min(ys) / h, max(xs) / w, max(ys) / h]
                flag = bool(BRANDS.search(text.replace(" ", "")))
                found.append((text, frac, flag))
                if flag:
                    hits.append({"t": t, "text": text, "box": [round(v, 4) for v in frac]})
            if i % FPS == 0:
                d = ImageDraw.Draw(im)
                for text, (x0, y0, x1, y1), flag in found:
                    d.rectangle([x0 * w, y0 * h, x1 * w, y1 * h], outline=(255, 0, 0) if flag else (0, 200, 255), width=4 if flag else 1)
                for k in range(1, 10):
                    d.line([(w * k / 10, 0), (w * k / 10, h)], fill=(255, 255, 0), width=1)
                    d.line([(0, h * k / 10), (w, h * k / 10)], fill=(255, 255, 0), width=1)
                d.rectangle([0, 0, 64, 26], fill=(0, 0, 0)); d.text((6, 6), f"{int(t)}s", fill=(255, 255, 255))
                im.thumbnail((240, 240)); thumbs.append(im)
    cols = 8; rows = (len(thumbs) + cols - 1) // cols
    tw = max(t.width for t in thumbs); th = max(t.height for t in thumbs)
    sheet = Image.new("RGB", (cols * (tw + 6), rows * (th + 6)), (20, 20, 20))
    for i, t in enumerate(thumbs):
        sheet.paste(t, ((i % cols) * (tw + 6), (i // cols) * (th + 6)))
    sheet.save(out_dir / f"{s}.png")
    (out_dir / f"{s}.json").write_text(json.dumps(hits, indent=1))
    print(s, "frames", len(frames), "flagged", len(hits), sorted({h["text"] for h in hits}))


if __name__ == "__main__":
    for v in sys.argv[2:]:
        scan(v, sys.argv[1])
