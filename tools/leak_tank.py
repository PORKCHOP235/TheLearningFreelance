"""Swap the cartoon leak bucket on the home page for a flat revenue tank.

The tank keeps the same hooks home-art.js uses (.la-hole[data-leak], .la-ring, .la-drop,
.la-patch, .leak-meter), so hover and patch still work. Liquid level and the "Revenue kept"
figure follow figure[data-fixed], which home-art.js sets.
Run: python tools/leak_tank.py dist/index.html
"""
import re
import sys
from pathlib import Path

TANK = dict(x=62, y=18, w=276, h=274, r=46)
# (leak index, x on the tank edge, y, drop direction)
HOLES = [(0, 62, 214, -1), (1, 338, 192, 1), (2, 62, 262, -1), (3, 338, 254, 1)]
PCTS = ["60%", "70%", "80%", "90%", "100%"]


def wave(fill, cls):
    d = "M30 0 Q57 -10 84 0" + "".join(f" T{138 + 54 * k} 0" for k in range(9)) + " V320 H60 Z"
    return f'<g class="la-wave {cls}"><path d="{d}" fill="{fill}"/></g>'


def hole(i, x, y, s):
    drops = "".join(
        f'<circle class="la-drop" r="5" style="--dx:{44 * s}px;--dy:{70 - (y - 192) // 2}px;--dl:{0.45 * k + 0.2 * i:.2f}s"/>'
        for k in range(3))
    patch = ('<g class="la-patch"><rect x="-15" y="-15" width="30" height="30" rx="9" fill="#c9a227"/>'
             '<path d="M-6 0.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>')
    return (f'<g class="la-hole" data-leak="{i}" transform="translate({x} {y})"><circle class="la-ring" r="16"/>'
            f'<circle r="7" fill="#051650" stroke="#a9b8ff" stroke-width="2"/>{drops}{patch}</g>')


def svg():
    t = TANK
    rect = f'x="{t["x"]}" y="{t["y"]}" width="{t["w"]}" height="{t["h"]}" rx="{t["r"]}"'
    ticks = "".join(f'<path d="M310 {y}h14" />' for y in (92, 140, 188, 236))
    pcts = "".join(f'<text class="la-pct" data-n="{n}" x="200" y="222" text-anchor="middle">{p}</text>' for n, p in enumerate(PCTS))
    return (
        '<svg viewBox="0 0 400 330" role="img" aria-hidden="true">'
        f'<defs><clipPath id="la-tank-clip"><rect {rect}/></clipPath></defs>'
        f'<rect class="la-tank" {rect} fill="#0a1d5c"/>'
        f'<g clip-path="url(#la-tank-clip)"><g class="la-liquid">{wave("#2f5bff", "la-wave-b")}{wave("#1735e8", "la-wave-f")}</g></g>'
        f'<rect class="la-edge" {rect} fill="none" stroke="#a9b8ff" stroke-opacity=".55" stroke-width="2"/>'
        f'<g class="la-ticks" stroke="#a9b8ff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round">{ticks}</g>'
        '<text class="la-k" x="200" y="76" text-anchor="middle">Revenue kept</text>'
        f'<g class="la-pcts">{pcts}</g>'
        + "".join(hole(*h) for h in HOLES) +
        '</svg>')


def main(path):
    p = Path(path)
    s = p.read_text(encoding="utf-8")
    m = re.search(r'(<figure class="leak-art"[^>]*>)\s*<svg viewBox="0 0 400 330".*?</svg>', s, re.S)
    assert m, "leak art not found"
    fig = ('<figure class="leak-art" data-fixed="0" aria-label="A tank of revenue leaking coins from four holes. '
           'Hover or select a problem to patch its hole and raise the revenue you keep.">')
    s = s[:m.start()] + fig + "\n  " + svg() + s[m.end():]
    p.write_text(s, encoding="utf-8")
    print("leak tank in place")


if __name__ == "__main__":
    main(sys.argv[1])
