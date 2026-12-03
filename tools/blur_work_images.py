"""Blur brand names and logos in the client work images, write web copies to dist/media/work/.
Boxes are fractions of the image (x0, y0, x1, y1): OCR finds plus hand-placed boxes for script logos.
Run: python tools/blur_work_images.py <folder with 19..38 images>"""
import sys
from pathlib import Path

from brand_blur import blur_image

OUT = Path(__file__).resolve().parents[1] / "dist" / "media" / "work"
BOXES = {
    19: [(0.40, 0.275, 0.616, 0.317)],                                              # "at Godfrey's"
    20: [(0.36, 0.86, 0.64, 0.985)],                                                # Chudo house logo + name
    21: [(0.426, 0.053, 0.565, 0.071), (0.435, 0.417, 0.762, 0.431), (0.52, 0.445, 0.69, 0.545)],  # name, URL, QR
    22: [],
    23: [(0.84, 0.09, 0.995, 0.875), (0.36, 0.355, 0.52, 0.43)],                  # vertical name, script on phone
    24: [], 25: [], 26: [],
    27: [(0.02, 0.78, 0.28, 0.88)],                                                 # script logo
    28: [(0.385, 0.572, 0.757, 0.746)],                                             # "at Godfrey's" on the flag
    29: [(0.586, 0.676, 0.876, 0.696)],                                             # "Godfrey's experience."
    30: [(0.30, 0.0, 0.70, 0.095), (0.337, 0.515, 0.664, 0.536)],                   # header logo, welcome line
    31: [(0.17, 0.09, 0.42, 0.17)],                                                 # FIFA
    32: [],
    33: [(0.27, 0.815, 0.37, 0.85)],                                                # RYOBI
    34: [(0.78, 0.745, 0.88, 0.785)],                                               # RYOBI on the mower
    35: [(0.30, 0.455, 0.41, 0.515), (0.78, 0.52, 0.90, 0.58), (0.31, 0.83, 0.43, 0.91)],  # chocolate plaques
    36: [(0.19, 0.39, 0.43, 0.82)],                                                 # vermouth label
    37: [], 38: [],
}

if __name__ == "__main__":
    src = Path(sys.argv[1])
    for n, boxes in BOXES.items():
        f = next(src.glob(f"{n}.*"))
        blur_image(f, OUT / f"img-{n}.webp", boxes, max_side=1400)
        print(n, len(boxes), "boxes ->", f"img-{n}.webp")
