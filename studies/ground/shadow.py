"""Repeat a single tracked frame with the wheel excluded from Cycles shadow rays."""

import argparse
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import wheel
from core import ROOT

base = wheel.build


def no_shadow():
    group, trace = base()
    off = []
    for o in group.children_recursive:
        if o.type in {"MESH", "CURVE", "FONT", "SURFACE"}:
            assert o.visible_shadow
            o.visible_shadow = False
            off.append(o)
    assert len(off) > 10
    print("WHEEL shadow-ray visibility off for", len(off), "renderable parts")
    return group, trace


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--device", choices=("CPU", "CUDA", "OPTIX"), default="CPU")
    args = p.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    args.width, args.samples, args.resume = 1600, 48, False
    args.out = ROOT / ".local" / "ground" / "shadow"
    args.frames, args.shot, args.modes = [22], "track", ["mesh", "box"]
    wheel.build = no_shadow
    wheel.shoot(args)
    for mode in args.modes:
        file = Path(args.shot) / mode / "022.json"
        original = json.loads((args.out.parent / "wheel" / file).read_bytes())
        summary = json.loads((args.out / file).read_bytes())
        assert original == summary
        summary["wheel_shadow_ray_visibility"] = False
        (args.out / file).write_bytes((json.dumps(summary, indent=2) + "\n").encode())


if __name__ == "__main__":
    main()
