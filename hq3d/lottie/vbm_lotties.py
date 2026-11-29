"""Brand Lottie animations for the VBM home page, built with the lottie-animator skill's motion.py.

Register: quiet and precise (no overshoot). Each loops: first and last values match.
Run: python vbm_lotties.py  ->  writes ../../dist/hq/lottie/*.json
"""
import sys
from pathlib import Path

SKILL = Path.home() / ".claude" / "skills" / "lottie-animator" / "scripts"
sys.path.insert(0, str(SKILL))
from motion import *  # noqa: E402,F403

C = {"navy": "#051650", "royal": "#123499", "electric": "#1735e8", "blue": "#2f5bff",
     "lilac": "#a9b8ff", "pale": "#dfe3f4", "gold": "#c9a227", "white": "#ffffff", "green": "#22c55e"}
OUT = Path(__file__).resolve().parents[2] / "dist" / "hq" / "lottie"


def growth_chart():
    """Growth chart: bars rise in a stagger, then a gold arrow draws over them."""
    op = 168
    base_y = 186
    bars = []
    heights = [58, 86, 112, 146]
    colours = [C["lilac"], C["blue"], C["electric"], C["royal"]]
    for i, (h, col) in enumerate(zip(heights, colours)):
        start = i * 5
        sy = track((start, [100, 26], "out"), (start + 34, [100, 100], "out"), (124 + i * 3, [100, 100], "in-out"), (op - 6, [100, 26]))
        bars.append(layer(f"Bar {i + 1}", group(f"Bar {i + 1}", rect([30, h], p=(0, -h / 2), r=6), fill(col)),
                          p=(62 + i * 40, base_y), s=sy))
    arrow = layer("Arrow",
                  group("Line", *svg("M48 150 L96 118 L132 128 L186 66"), stroke(C["gold"], 9),
                        trim(0, track((36, 0, "out"), (72, 100, "out"), (122, 100, "in-out"), (op - 10, 0)))),
                  group("Head", *svg("M170 62 L190 62 L190 82"), stroke(C["gold"], 9),
                        trim(0, track((62, 0, "out"), (78, 100, "out"), (118, 100, "in-out"), (op - 16, 0)))),
                  o=track((36, 0, "out"), (42, 100, "out"), (op - 14, 100, "in-out"), (op - 6, 0)))
    axis = layer("Axis", group("Axis", *svg("M34 190 L206 190"), stroke(C["pale"], 5)))
    return comp("Growth chart", 240, 240, [arrow] + bars[::-1] + [axis], op=op, about=growth_chart.__doc__)


def chat_sale():
    """Chat to sale: typing dots in a bubble, the bubble resolves into a gold coin with a check."""
    op = 200
    dots = []
    for i in range(3):
        t0 = 6 + i * 6
        x = -24 + i * 24
        y = track((0, [x, 0], "swing"), (t0, [x, 0], "swing"), (t0 + 12, [x, -10], "swing"), (t0 + 24, [x, 0], "swing"),
                  (t0 + 36, [x, -10], "swing"), (t0 + 48, [x, 0], "out"), (op, [x, 0]))
        dots.append(group(f"Dot {i + 1}", ellipse(16), fill(C["electric"] if i == 1 else C["royal"]), p=y))
    dot_layer = layer("Dots", *dots, p=(104, 104),
                      o=track((0, 100, "out"), (70, 100, "out"), (82, 0, "out"), (op - 16, 0, "out"), (op - 4, 100)))
    bubble = layer("Bubble",
                   group("Tail", *svg("M-34 30 L-46 56 L-14 34"), fill(C["white"])),
                   group("Body", path(squircle(140, 88, 26)), fill(C["white"])),
                   p=(104, 104),
                   s=track((0, [100, 100], "out"), (70, [100, 100], "in-out"), (90, [70, 70], "out"), (op - 18, [70, 70], "out"), (op - 2, [100, 100])),
                   o=track((0, 100, "out"), (72, 100, "out"), (90, 0, "out"), (op - 18, 0, "out"), (op - 2, 100)))
    coin = layer("Coin",
                 group("Check", *svg("M-20 2 L-6 16 L22 -14"), stroke(C["white"], 11),
                       trim(0, track((96, 6, "out"), (122, 100, "out"), (op - 30, 100, "in-out"), (op - 18, 6)))),
                 group("Rim", ellipse(96), stroke(C["white"], 4, o=55)),
                 group("Disc", ellipse(116), fill(C["gold"])),
                 p=(120, 120),
                 s=track((80, [86, 86], "out"), (104, [100, 100], "out"), (op - 30, [100, 100], "in-out"), (op - 16, [86, 86])),
                 o=track((80, 0, "out"), (92, 100, "out"), (op - 30, 100, "in-out"), (op - 16, 0)))
    ripple = layer("Ripple",
                   group("Ring", ellipse(track((112, [116, 116], "out"), (150, [176, 176]))), stroke(C["gold"], track((112, 5, "out"), (150, 1)))),
                   p=(120, 120), o=track((112, 0, "out"), (116, 50, "out"), (150, 0, "out"), (op, 0)))
    return comp("Chat to sale", 240, 240, [coin, ripple, dot_layer, bubble], op=op, about=chat_sale.__doc__)


def calendar_check():
    """Calendar check: the free-call date gets a check that writes itself, one quiet ripple."""
    op = 168
    body = layer("Calendar",
                 group("Ring L", path(squircle(10, 26, 5)), fill(C["navy"]), p=(-34, -66)),
                 group("Ring R", path(squircle(10, 26, 5)), fill(C["navy"]), p=(34, -66)),
                 group("Header", path(squircle(150, 40, 14)), fill(C["electric"]), p=(0, -44)),
                 group("Grid", *[x for r in range(2) for c in range(4) for x in [group(f"D{r}{c}", rect([16, 12], p=(-42 + c * 28, 2 + r * 24), r=3), fill(C["pale"]))]]),
                 group("Page", path(squircle(150, 140, 18)), fill(C["white"])),
                 p=(120, 128))
    check = layer("Check",
                  group("Badge", *svg("M-14 0 L-4 10 L16 -10"), stroke(C["white"], 7),
                        trim(0, track((30, 6, "out"), (56, 100, "out"), (124, 100, "in-out"), (op - 12, 6)))),
                  group("Disc", ellipse(56), fill(C["green"])),
                  p=(162, 168),
                  s=track((18, [80, 80], "out"), (38, [100, 100], "out"), (124, [100, 100], "in-out"), (op - 8, [80, 80])),
                  o=track((18, 0, "out"), (26, 100, "out"), (124, 100, "in-out"), (op - 8, 0)))
    ripple = layer("Ripple", group("Ring", ellipse(track((52, [56, 56], "out"), (90, [98, 98]))), stroke(C["green"], track((52, 4, "out"), (90, 1)))),
                   p=(162, 168), o=track((52, 0, "out"), (56, 50, "out"), (90, 0, "out"), (op, 0)))
    return comp("Calendar check", 240, 240, [check, ripple, body], op=op, about=calendar_check.__doc__)


def team_network():
    """Team network: three people connect to the VBM hub, the hub breathes, links undraw to loop."""
    op = 200
    hub = (120, 128)
    people = [(46, 66), (194, 66), (120, 212)]
    links, nodes = [], []
    for i, (x, y) in enumerate(people):
        t0 = 10 + i * 6
        links.append(group(f"Link {i + 1}", *svg(f"M{hub[0]} {hub[1]} L{x} {y}"), stroke(C["lilac"], 5, dash=None),
                           trim(0, track((t0, 0, "out"), (t0 + 30, 100, "out"), (150 + i * 3, 100, "in-out"), (op - 8, 0)))))
        nodes.append(layer(f"Person {i + 1}",
                           group("Head", ellipse(18), fill(C["white"]), p=(0, -8)),
                           group("Shoulders", *svg("M-14 14 C-14 2 14 2 14 14 Z"), fill(C["white"])),
                           group("Disc", ellipse(46), fill(C["royal"] if i != 1 else C["blue"])),
                           p=(x, y), s=track((t0 + 16, [100, 100], "swing"), (t0 + 40, [106, 106], "swing"), (t0 + 64, [100, 100], "out"), (op, [100, 100]))))
    hub_layer = layer("Hub",
                      group("V", *svg("M-16 -10 L0 12 L16 -10"), stroke(C["white"], 7)),
                      group("Disc", ellipse(62), fill(C["electric"])),
                      p=hub, s=track((0, [100, 100], "swing"), (50, [108, 108], "swing"), (100, [100, 100], "swing"), (150, [108, 108], "swing"), (op, [100, 100])))
    ring = layer("Pulse", group("Ring", ellipse(track((40, [62, 62], "out"), (96, [132, 132]))), stroke(C["electric"], track((40, 4, "out"), (96, 1)))),
                 p=hub, o=track((40, 0, "out"), (44, 45, "out"), (96, 0, "out"), (op, 0)))
    link_layer = layer("Links", *links)
    return comp("Team network", 240, 240, [hub_layer, ring] + nodes + [link_layer], op=op, about=team_network.__doc__)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in [("growth-chart", growth_chart), ("chat-sale", chat_sale), ("calendar-check", calendar_check), ("team-network", team_network)]:
        doc = fn()
        doc["meta"]["tc"] = "#051650" if name == "chat-sale" else "#ffffff"
        (OUT / f"{name}.json").write_text(dumps(doc) + "\n", encoding="utf-8")
        print(OUT / f"{name}.json")
