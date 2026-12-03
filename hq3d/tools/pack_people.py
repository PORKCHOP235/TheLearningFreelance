"""Pack the Quaternius modular characters (CC0) for the web.

Each source .gltf repeats 24 animations and all four body parts. This keeps only the parts the
Creative HQ uses, drops the animations from outfit files, and writes one animation file per
pack (men, women) with the three clips the HQ plays. Output: GLB files in dist/hq/models/people.
Run: python tools/pack_people.py
"""
import base64
import json
import struct
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
SRC = HERE / "assets-src" / "quaternius" / "in"
OUT = HERE.parent / "dist" / "hq" / "models" / "people"

# file -> parts kept (Head, Body, Legs, Feet). Animations are kept only in the anim files.
OUTFITS = {
    "Suit": ["Head", "Body", "Legs", "Feet"],
    "Casual_2": ["Head", "Body", "Legs", "Feet"],
    "Casual_Hoodie": ["Head", "Body"],
    "Adventurer": ["Head"],
    "Beach": ["Head"],
    "W_Suit": ["Head", "Body", "Legs", "Feet"],
    "W_Formal": ["Head", "Body", "Legs", "Feet"],
    "W_Casual": ["Head", "Body", "Legs", "Feet"],
    "W_Adventurer": ["Head"],
    "W_SciFi": ["Head"],
}
ANIMS = {"anims_m": "Suit", "anims_w": "W_Suit"}
KEEP_CLIPS = {"Idle_Neutral", "Walk", "Wave"}


def part_of(name):
    for p in ("Head", "Body", "Legs", "Feet"):
        if name.endswith("_" + p):
            return p
    return None


def load(name):
    j = json.loads((SRC / f"{name}.gltf").read_text(encoding="utf-8"))
    uri = j["buffers"][0]["uri"]
    data = base64.b64decode(uri.split(",", 1)[1])
    return j, data


def pack(j, data, keep_parts, keep_clips):
    # 1. detach meshes that are not kept (nodes stay, so skeleton indices never move)
    for n in j["nodes"]:
        if "mesh" in n:
            part = part_of(n.get("name", ""))
            if keep_parts is None or part not in keep_parts:
                n.pop("mesh", None)
                n.pop("skin", None)
    # 2. animations
    j["animations"] = [a for a in j.get("animations", []) if a["name"] in keep_clips]
    if not j["animations"]:
        j.pop("animations")
    # 3. meshes still referenced, remapped
    used_meshes = sorted({n["mesh"] for n in j["nodes"] if "mesh" in n})
    mesh_map = {old: new for new, old in enumerate(used_meshes)}
    j["meshes"] = [j["meshes"][i] for i in used_meshes]
    for n in j["nodes"]:
        if "mesh" in n:
            n["mesh"] = mesh_map[n["mesh"]]
    # 4. accessors still referenced
    acc = set()
    for m in j["meshes"]:
        for prim in m["primitives"]:
            acc.update(prim["attributes"].values())
            if "indices" in prim:
                acc.add(prim["indices"])
            for t in prim.get("targets", []):
                acc.update(t.values())
    for s in j.get("skins", []):
        if "inverseBindMatrices" in s:
            acc.add(s["inverseBindMatrices"])
    for a in j.get("animations", []):
        for smp in a["samplers"]:
            acc.update((smp["input"], smp["output"]))
    acc = sorted(acc)
    acc_map = {old: new for new, old in enumerate(acc)}
    # 5. rebuild buffer views and the binary chunk
    out, views, view_map = bytearray(), [], {}
    new_acc = []
    for old in acc:
        a = dict(j["accessors"][old])
        bv = a["bufferView"]
        if bv not in view_map:
            v = dict(j["bufferViews"][bv])
            while len(out) % 4:
                out.append(0)
            start, length = v.get("byteOffset", 0), v["byteLength"]
            v["byteOffset"] = len(out)
            v["buffer"] = 0
            out += data[start:start + length]
            view_map[bv] = len(views)
            views.append(v)
        a["bufferView"] = view_map[bv]
        new_acc.append(a)
    j["accessors"], j["bufferViews"] = new_acc, views
    for m in j["meshes"]:
        for prim in m["primitives"]:
            prim["attributes"] = {k: acc_map[v] for k, v in prim["attributes"].items()}
            if "indices" in prim:
                prim["indices"] = acc_map[prim["indices"]]
            if "targets" in prim:
                prim["targets"] = [{k: acc_map[v] for k, v in t.items()} for t in prim["targets"]]
    for s in j.get("skins", []):
        if "inverseBindMatrices" in s:
            s["inverseBindMatrices"] = acc_map[s["inverseBindMatrices"]]
    for a in j.get("animations", []):
        for smp in a["samplers"]:
            smp["input"], smp["output"] = acc_map[smp["input"]], acc_map[smp["output"]]
    while len(out) % 4:
        out.append(0)
    j["buffers"] = [{"byteLength": len(out)}]
    return j, bytes(out)


def glb(j, binary):
    js = json.dumps(j, separators=(",", ":")).encode("utf-8")
    js += b" " * ((4 - len(js) % 4) % 4)
    total = 12 + 8 + len(js) + 8 + len(binary)
    return (struct.pack("<III", 0x46546C67, 2, total) + struct.pack("<II", len(js), 0x4E4F534A) + js
            + struct.pack("<II", len(binary), 0x004E4942) + binary)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    for name, parts in OUTFITS.items():
        j, data = load(name)
        j, b = pack(j, data, parts, set())
        f = OUT / f"{name}.glb"; f.write_bytes(glb(j, b)); total += f.stat().st_size
        print(f"{f.name:20s} {f.stat().st_size / 1024:7.0f} KB  parts={parts}")
    for out_name, src in ANIMS.items():
        j, data = load(src)
        j, b = pack(j, data, [], KEEP_CLIPS)
        f = OUT / f"{out_name}.glb"; f.write_bytes(glb(j, b)); total += f.stat().st_size
        print(f"{f.name:20s} {f.stat().st_size / 1024:7.0f} KB  clips={[a['name'] for a in j['animations']]}")
    print(f"total {total / 1024 / 1024:.2f} MB")
