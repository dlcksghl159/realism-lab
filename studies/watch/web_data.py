"""Build and verify a small browser selection from the actual archived trials."""

from gzip import decompress
from hashlib import sha256
from itertools import product
import argparse
import json
import subprocess

from screen import HERE, ROOT, ACTORS, FAMILIES, LEVELS, levels
from acquire_follow import paths

DEST = ROOT / "docs/media/watch"
LOCAL = ROOT / ".local/watch/props"
VIEWS = [("Battery", 20, 22, 4.0), ("Skipper", 340, -2, 1.5), ("Lifeboat", 65, 22, 1.5)]
PUBLIC = ["battery.webp", "skipper.webp", "lifeboat.webp"]


def install():
    # Only this step requires the private Cycles renders and mesh ray package.
    from cast import Target
    import numpy as np
    from PIL import Image

    DEST.mkdir(parents=True, exist_ok=True)
    figures = []
    spread = json.loads((HERE / "spread.json").read_bytes())
    from screen import code, closest

    for (name, a, b, d), file in zip(VIEWS, PUBLIC):
        descriptor = json.loads((LOCAL / (name + ".json")).read_bytes())
        assert descriptor[:4] == [name, a, b, d]
        path = DEST / file
        subprocess.run(
            [
                "ffmpeg",
                "-loglevel",
                "error",
                "-y",
                "-i",
                str(LOCAL / (name + ".png")),
                "-c:v",
                "libwebp",
                "-quality",
                "96",
                "-compression_level",
                "6",
                str(path),
            ],
            check=True,
        )
        target = Target(name).view(a, b, d)
        x, y, w, h = descriptor[4]
        aspect = target.scale[0] / target.scale[1]
        assert abs(aspect - w / h) < 1e-8
        alpha = np.asarray(Image.open(path).convert("RGBA"))[:, :, 3]
        t = 1 - (np.arange(256) + 0.5) / 256
        ix = ((x + t * w) * alpha.shape[1]).astype(int)
        iy = ((y + t * h) * alpha.shape[0]).astype(int)
        rendered = alpha[iy[:, None], ix[None, :]] > 127
        mask, _ = target.shoot(256)
        union = int((rendered | mask).sum())
        intersection = int((rendered & mask).sum())
        assert intersection / union > 0.99
        bank = spread[name][code(*closest(a, b))]
        figures.append(
            dict(
                name=name,
                angle=[a, b, d],
                crop=descriptor[4],
                file=file,
                digest=sha256(path.read_bytes()).hexdigest(),
                overlap=[intersection, union],
                spread=target.project(bank).tolist(),
            )
        )
    (HERE / "portraits.json").write_bytes(
        (json.dumps(figures, indent=2) + "\n").encode()
    )


def configure():
    renders = json.loads((HERE / "portraits.json").read_bytes())
    subjects = json.loads(decompress((HERE / "sight-views.json.gz").read_bytes()))[
        "subjects"
    ]
    cards = []
    assert len(renders) == len(VIEWS) == len(ACTORS)
    for (name, a, b, d), render, path in zip(VIEWS, renders, PUBLIC):
        assert (
            render["angle"] == [a, b, d]
            and render["name"] == name
            and render["file"] == path
        )
        assert sha256((DEST / path).read_bytes()).hexdigest() == render["digest"]
        assert render["overlap"][0] > 0.99 * render["overlap"][1]
        (row,) = [r for r in subjects[name] if r["camera"] == render["angle"]]
        coords = [row["points"][m] for m in (0, 2, 4)]
        for positions, m in zip(coords, (0, 2, 4)):
            for i, values in enumerate(row["predictions"][m]):
                assert values == [
                    sum(levels(*point)[i] < q for point in positions) for q in LEVELS
                ]
        coords.append(render["spread"])
        cards.append(
            dict(
                name=name,
                file=path,
                angle=render["angle"],
                crop=render["crop"],
                ray=coords,
                visible=row["reference"],
                total=row["size"],
            )
        )
    meta = json.loads(decompress((HERE / "follow.json.gz").read_bytes()))["manifest"]
    trials = paths(24, (HERE / "follow-24.jsonl.gz").read_bytes(), meta)
    sets = []
    for delay, speed in product((1, 3, 6), (900, 1800)):
        tracks = []
        for method in ("strict", "threshold", "queue", "join"):
            run = trials[-900, 1, speed, delay, False, method]
            tracks.append([r[11:13] for r in run])
        sets.append(
            dict(delay=delay, speed=speed, x=[r[2] for r in run], actors=tracks)
        )
    return dict(cards=cards, families=FAMILIES, sets=sets)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--assets", action="store_true")
    p.add_argument("--write", action="store_true")
    args = p.parse_args()
    if not __debug__:
        raise ValueError("Enable assertions")
    if args.assets:
        install()
    meter = (ROOT / "skills/realism-lab/scripts/exposure.mjs").read_bytes()
    browser = DEST / "exposure.js"
    if args.write:
        browser.write_bytes(meter)
    if meter != browser.read_bytes():
        raise ValueError("Meter differs from the skill")
    data = (json.dumps(configure(), separators=(",", ":")) + "\n").encode()
    file = DEST / "lab.json"
    if args.write:
        file.write_bytes(data)
    if data != file.read_bytes():
        raise ValueError("Browser data changed")
    print(len(data), sha256(data).hexdigest())
