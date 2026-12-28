"""Cast one orbit for each target and elevation, retaining the reference counts."""

import argparse
from gzip import compress, decompress
from hashlib import sha256
import json
import numpy as np
from cast import Target, occupied
from screen import HERE, ROOT, ART, ACTORS, closest, code
from rail_masks import ANGLES, SWEEP, masks, phase


def capture():
    fixed = json.loads((HERE / "sight-bank.json").read_bytes())
    spread = json.loads((HERE / "spread.json").read_bytes())
    files = [
        HERE / file
        for file in (
            "screen.py",
            "cast.py",
            "rail_masks.py",
            "orbit.py",
            "spread.py",
            "sight-bank.json",
            "spread.json",
            "rails-plan.md",
        )
    ]
    sources = (
        files
        + [ART / (name + ".glb") for name in ACTORS]
        + [ROOT / "skills/realism-lab/scripts/sight.py"]
    )
    hashes = {
        p.relative_to(ROOT).as_posix(): sha256(p.read_bytes()).hexdigest()
        for p in sources
    }
    doc = {"inputs": hashes, "orbits": []}
    for name in ACTORS:
        target = Target(name)
        for tilt, d in ANGLES:
            frames = []
            for yaw in range(360):
                target.view(yaw, tilt, d)
                mask, _ = target.shoot(256)
                uv = occupied(mask)
                base = 45 * (yaw // 45)
                a, e = closest(yaw, tilt)
                cloud = [
                    fixed[name][code(a, e)],
                    spread[name][code(base, e)],
                    spread[name][code((base + 45) % 360, e)],
                ]
                positions = [target.project(points).tolist() for points in cloud]
                raw = [int(allow.sum()) for allow in masks(*uv.T)]
                if yaw % 15 == 0:
                    # Each U column has one weight, the count of hit pixels in that column.
                    u = (np.arange(256) + 0.5) / 256
                    weights = mask.sum(axis=0)
                    raw.extend(int(weights[phase(u, k, p)].sum()) for k, p in SWEEP)
                frames.append([len(uv), raw, positions])
            doc["orbits"].append([name, tilt, d, frames])
            print(name, tilt, d, len(frames), flush=True)
    battery = Target("Battery").view(20, 22, 4.0)
    doc["revisit"] = [
        battery.project(spread["Battery"][code(a, 10)]).tolist() for a in (0, 45)
    ]
    return (json.dumps(doc, separators=(",", ":"), sort_keys=True) + "\n").encode()


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--write", action="store_true")
    args = cli.parse_args()
    output = HERE / "orbit.json.gz"
    data = capture()
    if args.write:
        output.write_bytes(compress(data, mtime=0))
    assert decompress(output.read_bytes()) == data
    print(sha256(data).hexdigest())
