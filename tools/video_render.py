"""Render the client clips for the portfolio wall with brand names and logos removed.

Per clip: blur boxes tracked by OCR (rescanned at 6 fps), fixed blur boxes, and kept time ranges
(shots that show a moving logo are cut). Output: dist/media/work/clip-<id>.mp4 (muted, web size)
and clip-<id>.webp (poster). Run: python tools/video_render.py
"""
import json
import subprocess
import tempfile
from pathlib import Path

from brand_blur import BRANDS, ocr

SRC = Path(r"C:/Users/user/Downloads")
OUT = Path(__file__).resolve().parents[1] / "dist" / "media" / "work"
SCAN_FPS = 6

# id: (file, {keep: [(a, b)], track: [(a, b)] OCR-tracked windows, boxes: [(x0, y0, x1, y1, a, b)]})
CLIPS = {
    "1002": ("1002(2).mp4", {}),
    "0921": ("0921 (1)(1).mp4", {}),
    "0917": ("0917(1).mp4", {"track": [(0, 11.2)]}),
    "0914": ("0914 (1)(1).mp4", {}),
    "0911": ("0911(1).mp4", {}),
    "0901": ("0901(1).mp4", {"keep": [(0, 8.6)]}),
    "0811": ("0811.mp4", {"keep": [(21.5, 45.3)]}),
    "0709a": ("0709(12).mp4", {"keep": [(4, 6), (8, 16), (18, 31.5)]}),
    "0728": ("0728(1).mp4", {}),
    "0709b": ("0709(2).mp4", {"keep": [(7, 13.8), (15, 19), (20, 24), (27, 29.1)]}),
    "chef": ("Chef Godfrey.mp4", {"keep": [(0, 44.4)]}),
    "artwine": ("Art & Wine.mp4", {"keep": [(0, 11.9)], "track": [(0, 3.5)], "boxes": [(0.05, 0.53, 0.97, 0.64, 0, 3.0)]}),
    "0427": ("0427 (5).mp4", {"track": [(0, 8.8)]}),
    "artwiney": ("Art & Winey (6) (1).mp4", {"boxes": [(0.28, 0.05, 0.72, 0.19, 0, 99)]}),
    "pizzapour": ("Pizza and Pour Wednesday.mp4", {"keep": [(0, 8.9)]}),
}


def probe(f):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                          "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout.strip().split(",")
    return int(out[0]), int(out[1])


def tracked_boxes(f, windows):
    """OCR frames at SCAN_FPS inside each window; every brand hit becomes a short blur box."""
    boxes = []
    with tempfile.TemporaryDirectory() as td:
        subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-vf", f"fps={SCAN_FPS},scale=540:-2", f"{td}/f%05d.png"], check=True)
        frames = sorted(Path(td).glob("f*.png"))
        from PIL import Image
        for i, fr in enumerate(frames):
            t = i / SCAN_FPS
            if not any(a <= t <= b for a, b in windows):
                continue
            w, h = Image.open(fr).size
            res, _ = ocr()(str(fr))
            for box, text, _s in res or []:
                if BRANDS.search(text.replace(" ", "")):
                    xs = [p[0] for p in box]; ys = [p[1] for p in box]
                    boxes.append((min(xs) / w, min(ys) / h, max(xs) / w, max(ys) / h, t - 0.12, t + 0.2))
    return boxes


def merge(boxes):
    """Join hits of the same text over time into one union box with one time window."""
    out = []
    for b in sorted(boxes, key=lambda v: v[4]):
        for i, m in enumerate(out):
            ix = min(m[2], b[2]) - max(m[0], b[0]); iy = min(m[3], b[3]) - max(m[1], b[1])
            if ix > 0 and iy > 0 and b[4] <= m[5] + 0.4:
                out[i] = (min(m[0], b[0]), min(m[1], b[1]), max(m[2], b[2]), max(m[3], b[3]), min(m[4], b[4]), max(m[5], b[5]))
                break
        else:
            out.append(tuple(b))
    return out


def render(cid, name, spec):
    f = SRC / name
    W, H = probe(f)
    boxes = list(spec.get("boxes", []))
    if spec.get("track"):
        boxes += tracked_boxes(f, spec["track"])
    boxes = merge(boxes)
    chain, last, pad = [], "0:v", 0.025
    for k, (x0, y0, x1, y1, a, b) in enumerate(boxes):
        x, y = max(0, int((x0 - pad) * W)), max(0, int((y0 - pad) * H))
        w, h = min(W - x, int((x1 - x0 + 2 * pad) * W)), min(H - y, int((y1 - y0 + 2 * pad) * H))
        w, h = w - w % 2, h - h % 2
        r = max(6, min(w, h) // 5)
        chain.append(f"[{last}]split[m{k}][c{k}];[c{k}]crop={w}:{h}:{x}:{y},gblur=sigma={r}:steps=3[b{k}];"
                     f"[m{k}][b{k}]overlay={x}:{y}:enable='between(t,{a:.2f},{b:.2f})'[v{k}]")
        last = f"v{k}"
    keep = spec.get("keep")
    sel = ""
    if keep:
        expr = "+".join(f"between(t,{a},{b})" for a, b in keep)
        sel = f"select='{expr}',setpts=N/FRAME_RATE/TB,"
    scale = "scale=960:-2" if W > H else "scale=540:-2"
    chain.append(f"[{last}]{sel}{scale},fps=30,format=yuv420p[out]")
    out = OUT / f"clip-{cid}.mp4"; OUT.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(f), "-filter_complex", ";".join(chain), "-map", "[out]", "-an",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "29", "-movflags", "+faststart", str(out)], check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", "1.2", "-i", str(out), "-frames:v", "1", "-q:v", "75", str(OUT / f"clip-{cid}.webp")], check=True)
    dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)], capture_output=True, text=True).stdout.strip()
    print(f"{cid:10s} {len(boxes):3d} blur boxes  {float(dur):5.1f}s  {out.stat().st_size / 1e6:.2f} MB  {'landscape' if W > H else 'portrait'}")
    return {"id": cid, "boxes": len(boxes)}


if __name__ == "__main__":
    import sys
    only = set(sys.argv[1:])
    for cid, (name, spec) in CLIPS.items():
        if not only or cid in only:
            render(cid, name, spec)
