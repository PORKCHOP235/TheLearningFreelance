"""Motion graphics v2 for the three "How I help" cards (lottie-animator motion.py).

1 Get more customers: a phone plays a reel, hearts float up, a bar chart rises.
2 Turn inquiries into sales: leads drop into a funnel, a gold coin comes out.
3 Bring customers back: a text message flies out as a paper plane, five stars fill in.
440x240 on the pale card panel, 3 s loops, quiet register (no overshoot).
Run: python vbm_levers2.py -> ../../dist/hq/lottie/lever2-*.json
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path.home() / ".claude" / "skills" / "lottie-animator" / "scripts"))
from motion import *  # noqa: E402,F403

C = {"panel": "#eef1fb", "lilac": "#7d93ff", "blue": "#2f5bff", "royal": "#123499", "electric": "#1735e8",
     "gold": "#c9a227", "white": "#ffffff", "edge": "#c9d3f0", "green": "#22c55e", "navy": "#051650",
     "pink": "#f0567a", "grey": "#d3d9ee"}
OUT = Path(__file__).resolve().parents[2] / "dist" / "hq" / "lottie"
W, H, OP = 440, 240, 180
HEART = "M0 14 C-16 3 -19 -6 -14 -12 C-9 -18 -2 -16 0 -10 C2 -16 9 -18 14 -12 C19 -6 16 3 0 14 Z"
STAR = "M0 -16 L5 -6 L15 -5 L7 2 L9 13 L0 7 L-9 13 L-7 2 L-15 -5 L-5 -6 Z"


def panel():
    return layer("Panel", group("Panel", path(squircle(W, H, 32)), fill(C["panel"])), p=(W / 2, H / 2))


def keys0(t0, *rest):
    """A track whose first move starts at t0 (a leading rest key only when t0 > 0)."""
    first = rest[0]
    return track(*([(0, first[1], first[2])] if t0 else []), *rest)


def reach_card():
    """Get more customers: a reel plays on a phone, hearts float up, reach bars rise."""
    phone = layer("Phone",
                  group("Play", *svg("M-8 -12 L12 0 L-8 12 Z"), fill(C["white"]), p=(0, -8)),
                  group("Caption 1", rect([60, 7], p=(-8, 56), r=3), fill(C["white"], o=80)),
                  group("Caption 2", rect([40, 7], p=(-18, 68), r=3), fill(C["white"], o=60)),
                  group("Screen", path(squircle(90, 168, 14)), fill(C["electric"])),
                  group("Body", path(squircle(104, 184, 20)), fill(C["navy"])),
                  p=(150, 120))
    hearts = []
    for i, (x, col, t0) in enumerate([(206, C["pink"], 0), (232, C["electric"], 40), (214, C["lilac"], 80)]):
        pos = keys0(t0, (t0, [x, 170], "out"), (t0 + 70, [x + 10, 60], "out"), (OP, [x + 10, 60]))
        op = keys0(t0, (t0, 0, "out"), (t0 + 8, 100, "out"), (t0 + 50, 100, "in"), (t0 + 70, 0, "out"), (OP, 0))
        hearts.append(layer(f"Heart {i + 1}", group("Heart", *svg(HEART), fill(col)), p=pos, o=op))
    bars = []
    for i, (h, col) in enumerate([(40, C["lilac"]), (66, C["blue"]), (96, C["electric"])]):
        t0 = 10 + i * 10
        sy = track((0, [100, 20], "out"), (t0, [100, 20], "out"), (t0 + 40, [100, 100], "out"), (140, [100, 100], "in-out"), (OP, [100, 20]))
        bars.append(layer(f"Bar {i + 1}", group("Bar", rect([24, h], p=(0, -h / 2), r=5), fill(col)), p=(300 + i * 36, 186), s=sy))
    base = layer("Baseline", group("Line", *svg("M284 188 H392"), stroke(C["edge"], 4)))
    return comp("Reach", W, H, hearts + [phone] + bars + [base, panel()], op=OP, about=reach_card.__doc__)


def funnel_card():
    """Turn inquiries into sales: leads drop into the funnel, a gold coin comes out the bottom."""
    leads = []
    for i, (x, col, t0) in enumerate([(178, C["lilac"], 0), (222, C["blue"], 22), (262, C["royal"], 44)]):
        pos = keys0(t0, (t0, [x, 18], "in"), (t0 + 36, [220, 92], "out"), (OP, [220, 92]))
        op = keys0(t0, (t0, 0, "out"), (t0 + 6, 100, "out"), (t0 + 30, 100, "in"), (t0 + 38, 0, "out"), (OP, 0))
        leads.append(layer(f"Lead {i + 1}", group("Dot", ellipse(22), fill(col)), p=pos, o=op))
    funnel = layer("Funnel",
                   group("Rim", path(squircle(184, 18, 9)), fill(C["royal"]), p=(0, -50)),
                   group("Cone", *svg("M-86 -44 H86 L20 26 V54 H-20 V26 Z"), fill(C["electric"])),
                   p=(220, 112))
    coin = layer("Coin",
                 group("Dollar", *svg("M7 -8 C4 -12 -8 -12 -8 -5 C-8 1 8 -1 8 6 C8 13 -5 13 -8 8 M0 -15 V15"), stroke(C["white"], 4)),
                 group("Disc", ellipse(46), fill(C["gold"])),
                 p=track((0, [220, 168], "out"), (80, [220, 168], "out"), (104, [220, 206], "out"), (150, [220, 206], "in"), (OP, [220, 168])),
                 o=track((0, 0, "out"), (80, 0, "out"), (90, 100, "out"), (150, 100, "in"), (168, 0, "out"), (OP, 0)),
                 s=track((0, [100, 100], "in-out"), (110, [100, 100], "in-out"), (125, [14, 100], "in-out"), (140, [100, 100], "in-out"), (OP, [100, 100])))
    check = layer("Check",
                  group("Mark", *svg("M-8 0 L-2 6 L8 -5"), stroke(C["white"], 4)),
                  group("Badge", ellipse(30), fill(C["green"])),
                  p=(252, 192), s=track((0, [80, 80], "out"), (104, [80, 80], "out"), (116, [100, 100], "out"), (150, [100, 100], "in"), (OP, [80, 80])),
                  o=track((0, 0, "out"), (104, 0, "out"), (112, 100, "out"), (150, 100, "in"), (166, 0, "out"), (OP, 0)))
    return comp("Funnel", W, H, [check, coin] + leads + [funnel, panel()], op=OP, about=funnel_card.__doc__)


def review_card():
    """Bring customers back: a text goes out as a paper plane and five review stars light up."""
    sms = layer("Message",
                group("Line 1", rect([66, 8], p=(-6, -10), r=4), fill(C["edge"])),
                group("Line 2", rect([44, 8], p=(-17, 8), r=4), fill(C["edge"])),
                group("Tail", *svg("M-30 28 L-38 46 L-14 30"), fill(C["white"])),
                group("Bubble", path(squircle(104, 64, 18)), fill(C["white"]), stroke(C["edge"], 3)),
                p=(102, 82))
    plane = layer("Plane",
                  group("Fold", *svg("M-14 -2 L4 6 L-4 14"), stroke(C["royal"], 3)),
                  group("Wing", *svg("M-20 -6 L22 -16 L4 14 Z"), fill(C["electric"])),
                  p=track((0, [160, 82], "in-out"), (14, [160, 82], "in-out"), (62, [372, 46], "in-out", {"to": [60, -40], "ti": [-50, 10]}), (OP, [372, 46])),
                  r=track((0, -6, "in-out"), (62, -18, "in-out"), (OP, -18)),
                  o=track((0, 0, "out"), (14, 100, "out"), (54, 100, "in"), (64, 0, "out"), (OP, 0)))
    stars = []
    for i in range(5):
        x, t0 = 140 + i * 40, 66 + i * 10
        stars.append(layer(f"Gold {i + 1}", group("Star", *svg(STAR), fill(C["gold"])), p=(x, 178),
                           s=track((0, [70, 70], "out"), (t0, [70, 70], "out"), (t0 + 12, [100, 100], "out"), (160, [100, 100], "in"), (OP, [70, 70])),
                           o=track((0, 0, "out"), (t0, 0, "out"), (t0 + 8, 100, "out"), (160, 100, "in"), (174, 0, "out"), (OP, 0))))
    grey = layer("Stars base", *[group(f"Base {i + 1}", *svg(STAR), fill(C["grey"]), p=(140 + i * 40, 178)) for i in range(5)])
    return comp("Reviews", W, H, [plane] + stars + [grey, sms, panel()], op=OP, about=review_card.__doc__)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in [("lever2-reach", reach_card), ("lever2-funnel", funnel_card), ("lever2-reviews", review_card)]:
        doc = fn(); doc["meta"]["tc"] = "#ffffff"
        (OUT / f"{name}.json").write_text(dumps(doc) + "\n", encoding="utf-8")
        print(name)
