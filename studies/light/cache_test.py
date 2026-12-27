"""A → B → A′ on the same camera, illumination, 24 samples, seed and display encoding."""

import argparse
import hashlib
import json
from data import CACHE, ROOT, SNAPSHOT

FIELDS = ("transport", "bands", "restored")
CONDITIONS = ("keep-plain", "keep-tag", "new-plain", "new-tag")
OUT = ROOT / "docs" / "media" / "light" / "aba"
RECTANGLES = dict(foam=(215, 221, 545, 360), above=(0, 0, 768, 138), full=(0, 0, 768, 432))


def run(write=False, decode=False):
    if write:
        OUT.mkdir(exist_ok=True, parents=True)
        for key in CONDITIONS:
            for field in FIELDS:
                src = CACHE / "aba" / key / (field + ".webp")
                (OUT / (key + "-" + field + ".webp")).write_bytes(src.read_bytes())
    file = SNAPSHOT / "cache.json"
    if not write:
        old = json.loads(file.read_bytes())
    result = {}
    for key in CONDITIONS:
        paths = [OUT / (key + "-" + field + ".webp") for field in FIELDS]
        signature = [hashlib.sha256(p.read_bytes()).hexdigest() for p in paths]
        if write or decode:
            from PIL import Image, ImageChops

            def read(p):
                with Image.open(p) as im:
                    assert im.size == (768, 432) and im.mode == "RGB"
                    return im.copy()

            a, b, c = map(read, paths)

            def compare(other):
                d = ImageChops.difference(a, other)

                def mae(crop):
                    h = crop.histogram()
                    n = 3 * crop.width * crop.height
                    assert sum(h) == n
                    return round(sum((j % 256) * v for j, v in enumerate(h)) / n, 8)

                return {r: mae(d.crop(rect)) for r, rect in RECTANGLES.items()}

            moved, restored = compare(b), compare(c)
        else:
            moved = old[key]["change"]
            restored = old[key]["restore"]
        assert all(0 <= x <= 255 for c in (moved, restored) for x in c.values())
        result[key] = dict(change=moved, restore=restored, sha256=signature)
        print(key, "A/B", moved["foam"], "A/return", restored["foam"], "above", moved["above"])
    if write:
        file.write_bytes((json.dumps(result, indent=2) + "\n").encode())
    assert result == json.loads(file.read_bytes())


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    p.add_argument("--decode", action="store_true")
    a = p.parse_args()
    run(a.write, a.decode)
