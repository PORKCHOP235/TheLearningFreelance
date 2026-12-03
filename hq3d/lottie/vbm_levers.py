"""Motion graphics for the three "How I help" cards on the home page (lottie-animator motion.py).

Same art as the original card drawings (people + magnet, chat to sale, loop with a heart),
now moving. 440x240 on the pale card panel, 3 s loops, quiet register (no overshoot).
Run: python vbm_levers.py -> ../../dist/hq/lottie/lever-*.json
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path.home() / ".claude" / "skills" / "lottie-animator" / "scripts"))
from motion import *  # noqa: E402,F403

C = {"panel": "#eef1fb", "lilac": "#7d93ff", "blue": "#2f5bff", "royal": "#123499", "electric": "#1735e8",
     "gold": "#c9a227", "field": "#a9b8ff", "white": "#ffffff", "edge": "#c9d3f0", "green": "#22c55e", "navy": "#051650"}
OUT = Path(__file__).resolve().parents[2] / "dist" / "hq" / "lottie"
W, H, OP = 440, 240, 180


def panel():
    return layer("Panel", group("Panel", path(squircle(W, H, 32)), fill(C["panel"])), p=(W / 2, H / 2))


def person(nm, color, x, y, t0):
    """A person that leans toward the magnet and settles back, a little later than the one before."""
    px = track(*([(0, [x, y], "in-out")] if t0 else []), (t0, [x, y], "in-out"), (t0 + 50, [x + 26, y], "in-out"),
               (t0 + 95, [x + 26, y], "in-out"), (t0 + 140, [x, y], "in-out"), (OP, [x, y]))
    return layer(nm, group("Head", ellipse(36), fill(color), p=(0, -28)),
                 group("Body", *svg("M-26 28 C-26 0 26 0 26 28 Z"), fill(color)), p=px)


def magnet_card():
    """Get more customers: a magnet pulls three people in while its field ripples."""
    people = [person("Person 1", C["lilac"], 64, 128, 16), person("Person 2", C["blue"], 128, 128, 8), person("Person 3", C["royal"], 192, 128, 0)]
    field = layer("Field",
                  group("Arc 1", *svg("M256 80 Q216 120 256 164"), stroke(C["field"], 4, dash=(8, 12, track((0, 0, "linear"), (OP, -80))))),
                  group("Arc 2", *svg("M236 60 Q176 120 236 184"), stroke(C["field"], 4, dash=(8, 12, track((0, 0, "linear"), (OP, -80))))),
                  o=track((0, 55, "swing"), (OP / 2, 100, "swing"), (OP, 55)))
    magnet = layer("Magnet",
                   group("Tip L", rect([28, 20], p=(-38, -62), r=4), fill(C["gold"])),
                   group("Tip R", rect([28, 20], p=(38, -62), r=4), fill(C["gold"])),
                   group("U", *svg("M-38 -52 V0 C-38 52 38 52 38 0 V-52"), stroke(C["electric"], 28, cap="butt")),
                   p=(320, 132), r=track((0, -6, "swing"), (OP / 2, 4, "swing"), (OP, -6)))
    return comp("Magnet", W, H, [magnet, field] + people + [panel()], op=OP, about=magnet_card.__doc__)


def sale_card():
    """Turn inquiries into sales: typing dots in a chat bubble, an arrow, a coin that turns, a check."""
    dots = []
    for i, col in enumerate([C["lilac"], C["blue"], C["royal"]]):
        x, t0 = 80 + i * 26, i * 8
        y = track(*([(0, [x, 104], "swing")] if t0 else []), (t0, [x, 104], "swing"), (t0 + 14, [x, 94], "swing"), (t0 + 28, [x, 104], "swing"),
                  (t0 + 60, [x, 104], "swing"), (t0 + 74, [x, 94], "swing"), (t0 + 88, [x, 104], "swing"), (OP, [x, 104]))
        dots.append(group(f"Dot {i + 1}", ellipse(16), fill(col), p=y))
    chat = layer("Chat", *dots,
                 group("Tail", *svg("M68 148 L56 176 L88 148"), fill(C["white"]), stroke(C["edge"], 4)),
                 group("Bubble", path(squircle(140, 88, 24)), fill(C["white"]), stroke(C["edge"], 4), p=(106, 104)),
                 p=(0, 0), s=track((0, [100, 100], "swing"), (90, [103, 103], "swing"), (OP, [100, 100])))
    arrow = layer("Arrow",
                  group("Line", *svg("M196 112 H272"), stroke(C["electric"], 8, dash=(12, 14, track((0, 0, "linear"), (OP, -104))))),
                  group("Head", *svg("M264 92 L284 112 L264 132"), stroke(C["electric"], 8)))
    coin = layer("Coin",
                 group("Dollar", *svg("M14 -16 C8 -24 -16 -24 -16 -10 C-16 2 16 -2 16 12 C16 26 -10 26 -16 16 M0 -30 V30"), stroke(C["white"], 7)),
                 group("Ring", ellipse(80), stroke(C["white"], 4, o=70)),
                 group("Disc", ellipse(104), fill(C["gold"])),
                 p=(356, 112), s=track((0, [100, 100], "in-out"), (60, [100, 100], "in-out"), (80, [12, 100], "in-out"), (100, [100, 100], "in-out"), (OP, [100, 100])))
    check = layer("Check",
                  group("Mark", *svg("M-10 0 L-3 7 L10 -7"), stroke(C["white"], 5),
                        trim(0, track((0, 0, "out"), (100, 0, "out"), (118, 100, "out"), (160, 100, "in-out"), (OP, 0)))),
                  group("Badge", ellipse(44), fill(C["green"])),
                  p=(396, 68), s=track((0, [80, 80], "out"), (98, [80, 80], "out"), (112, [100, 100], "out"), (160, [100, 100], "in-out"), (OP, [80, 80])),
                  o=track((0, 0, "out"), (98, 0, "out"), (108, 100, "out"), (164, 100, "in-out"), (OP, 0)))
    return comp("Chat to sale", W, H, [check, coin, arrow, chat, panel()], op=OP, about=sale_card.__doc__)


def loop_card():
    """Bring customers back: two arcs circle a beating heart; a message flies in; a star turns."""
    ring = layer("Ring",
                 group("Arc A", ellipse(160), stroke(C["blue"], 12), trim(4, 42)),
                 group("Arc B", ellipse(160), stroke(C["lilac"], 12), trim(54, 92)),
                 p=(220, 120), r=track((0, 0, "linear"), (OP, 360)))
    heart = layer("Heart", group("Heart", *svg("M0 30 C-34 6 -40 -12 -30 -26 C-20 -40 -4 -34 0 -22 C4 -34 20 -40 30 -26 C40 -12 34 6 0 30 Z"), fill(C["electric"])),
                  p=(220, 118), s=track((0, [100, 100], "swing"), (20, [112, 112], "swing"), (40, [100, 100], "swing"), (90, [100, 100], "swing"),
                                        (110, [112, 112], "swing"), (130, [100, 100], "swing"), (OP, [100, 100])))
    mail = layer("Mail",
                 group("Flap", *svg("M-28 -18 L0 4 L28 -18"), stroke(C["lilac"], 4)),
                 group("Envelope", path(squircle(60, 44, 8)), fill(C["white"]), stroke(C["edge"], 4)),
                 p=track((0, [70, 64], "in-out"), (70, [70, 64], "in-out"), (120, [150, 96], "in-out"), (150, [150, 96], "in-out"), (OP, [70, 64])),
                 o=track((0, 100, "out"), (110, 100, "out"), (126, 0, "out"), (160, 0, "out"), (OP, 100)))
    star = layer("Star", group("Star", *svg("M0 -24 L7 -9 L23 -7 L11 4 L14 20 L0 12 L-14 20 L-11 4 L-23 -7 L-7 -9 Z"), fill(C["gold"])),
                 p=(356, 176), r=track((0, 0, "in-out"), (90, 72, "in-out"), (OP, 0)),
                 s=track((0, [100, 100], "swing"), (90, [118, 118], "swing"), (OP, [100, 100])))
    return comp("Loop", W, H, [mail, heart, star, ring, panel()], op=OP, about=loop_card.__doc__)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in [("lever-magnet", magnet_card), ("lever-sale", sale_card), ("lever-loop", loop_card)]:
        doc = fn(); doc["meta"]["tc"] = "#ffffff"
        (OUT / f"{name}.json").write_text(dumps(doc) + "\n", encoding="utf-8")
        print(OUT / f"{name}.json")
