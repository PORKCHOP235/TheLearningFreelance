"""Find and blur brand names and logos in portfolio images (RapidOCR, offline).

detect(path)            -> list of (text, box, flagged) for every text line OCR finds
blur_image(src, dst, boxes) -> writes a copy with each box blurred (boxes in 0..1 fractions)
Run as a script to write an annotated contact sheet of every image for review.
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

BRANDS = re.compile(r"godfr|odfrey|bakery\.com|chudo|organiz|fifa|ryobi|maxxis|fot-?li|vermut|tempus|rubbermaid|"
                    r"sterilite|husky|kobalt|dewalt|peloton|toast|\.com", re.I)

_ocr = None


def ocr():
    global _ocr
    if _ocr is None:
        from rapidocr_onnxruntime import RapidOCR
        _ocr = RapidOCR()
    return _ocr


def detect(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    res, _ = ocr()(str(path))
    out = []
    for box, text, score in res or []:
        xs = [p[0] for p in box]; ys = [p[1] for p in box]
        frac = (min(xs) / w, min(ys) / h, max(xs) / w, max(ys) / h)
        out.append((text, frac, bool(BRANDS.search(text.replace(" ", "")))))
    return out


def blur_image(src, dst, boxes, pad=0.012, radius=None, max_side=1600):
    im = Image.open(src).convert("RGB")
    w, h = im.size
    for x0, y0, x1, y1 in boxes:
        bx = (max(0, int((x0 - pad) * w)), max(0, int((y0 - pad) * h)), min(w, int((x1 + pad) * w)), min(h, int((y1 + pad) * h)))
        region = im.crop(bx)
        r = radius or max(8, int(min(bx[2] - bx[0], bx[3] - bx[1]) * 0.28))
        region = region.filter(ImageFilter.GaussianBlur(r)).filter(ImageFilter.GaussianBlur(r))
        im.paste(region, bx[:2])
    if max(im.size) > max_side:
        s = max_side / max(im.size); im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    dst = Path(dst); dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, quality=84, method=6)


if __name__ == "__main__":
    src_dir, out_png = Path(sys.argv[1]), Path(sys.argv[2])
    files = sorted(p for p in src_dir.iterdir() if p.suffix.lower() in (".webp", ".jpg", ".png") and p.stem.isdigit() and 19 <= int(p.stem) <= 38)
    thumbs = []
    for f in files:
        found = detect(f)
        im = Image.open(f).convert("RGB"); im.thumbnail((360, 480)); d = ImageDraw.Draw(im); tw, th = im.size
        for text, (x0, y0, x1, y1), flag in found:
            d.rectangle([x0 * tw, y0 * th, x1 * tw, y1 * th], outline=(255, 0, 0) if flag else (0, 200, 255), width=3 if flag else 1)
        # 10% grid for placing manual boxes
        for k in range(1, 10):
            d.line([(tw * k / 10, 0), (tw * k / 10, th)], fill=(255, 255, 0), width=1)
            d.line([(0, th * k / 10), (tw, th * k / 10)], fill=(255, 255, 0), width=1)
        d.rectangle([0, 0, 40, 22], fill=(0, 0, 0)); d.text((4, 4), f.stem, fill=(255, 255, 255))
        thumbs.append(im)
        print(f.stem, [(t, [round(v, 3) for v in b]) for t, b, fl in found if fl])
    cols = 5; rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 370, rows * 490), (30, 30, 30))
    for i, t in enumerate(thumbs):
        sheet.paste(t, ((i % cols) * 370, (i // cols) * 490))
    sheet.save(out_png)
