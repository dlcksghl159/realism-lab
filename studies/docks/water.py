"""Classify the reflected hardware and check the registered decision."""

from argparse import ArgumentParser
from collections import Counter
import csv
import gzip
from hashlib import sha256
from io import StringIO
import json
from math import sin, cos, radians, dist
from pathlib import Path
from shutil import copyfile

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[1] / ".local/docks/reflect"
AREA = 960 * 540
POINTS = ["Deckhand", "Tender", "Crane", "Beacon", "Lake rescue", "Channel", "Basin"]
LAYOUTS = [
    ("photos", 0, 7, 602, 338),
    ("logical", 7, 19, 602, 338),
    ("larger", 19, 31, 1280, 720),
    ("physical", 31, 43, 960, 540),
    ("scaled", 43, 55, 451, 254),
]


def pack():
    from PIL import Image
    import numpy as np

    copyfile(CACHE / "views.json", CACHE / "water-views.json")
    data = bytearray()
    for i in range(165):
        with Image.open(CACHE / f"id/{i}.png") as f:
            image = np.asarray(f)
        assert image.shape == (540, 960, 4) and image.dtype == np.uint8
        red, green, blue, alpha = image.transpose(2, 0, 1)
        assert np.all(blue == 0) and np.all(alpha == 255) and not np.any(red & green)
        assert np.all((image == 0) | (image == 255))
        data.extend(np.packbits(red).tobytes())
        data.extend(np.packbits(green).tobytes())
    print(len(data), sha256(data).hexdigest())
    (CACHE / "water.bin.gz").write_bytes(gzip.compress(data, 9, mtime=0))


def samples(folder=HERE):
    views = json.loads((folder / "water-views.json").read_bytes())
    data = gzip.decompress((folder / "water.bin.gz").read_bytes())
    stride = AREA // 8
    assert len(views) == 165 and len(data) == 165 * stride * 2
    for group, start, end, x, y in LAYOUTS:
        for pose in range(start, end):
            shapes = []
            subject = (
                POINTS[pose] if group == "photos" else str(15 + 30 * (pose - start))
            )
            for mode in range(3):
                i = pose * 3 + mode
                prefix = views[i]
                assert prefix[:5] == [i, pose, mode, x, y]
                assert prefix[5:] == views[3 * pose][5:]
                if group != "photos":
                    a = radians(int(subject))
                    assert prefix[5] == 55
                    eye = [
                        16 * sin(a),
                        1.6 if (pose - start) % 2 == 0 else 6.0,
                        -5 + 16 * cos(a),
                    ]
                    assert dist(prefix[6], eye) < 0.00001
                n = i * 2 * stride
                masks = [
                    int.from_bytes(data[k : k + stride], "big") for k in (n, n + stride)
                ]
                assert not (masks[0] & masks[1])
                shapes.extend(masks)
            yield group, subject, shapes


def counts(folder=HERE):
    for group, subject, masks in samples(folder):
        wet, dry, after_wet, after_dry, off_wet, off_dry = masks
        yield dict(
            group=group,
            subject=subject,
            red=wet.bit_count(),
            green=dry.bit_count(),
            red_after=after_wet.bit_count(),
            green_after=after_dry.bit_count(),
            lost=(dry & ~after_dry).bit_count(),
            red_to_green=(wet & after_dry).bit_count(),
            black_to_green=(after_dry & ~(wet | dry)).bit_count(),
            off=(off_wet | off_dry).bit_count(),
        )


def aggregate(rows):
    result = {}
    for r in rows:
        book = result.setdefault(r["group"], Counter())
        book.update({key: v for key, v in r.items() if type(v) is int})
        book["hits"] += int(r["red"] > 0)
        book["views"] += 1
    return result


def selected(book):
    for k, q in book.items():
        if q["red_after"] or q["off"]:
            return False
        if k != "photos" and (q["hits"] < 3 or q["lost"] * 10000 > q["green"]):
            return False
    return True


def csv_bytes(rows):
    stream = StringIO()
    writer = csv.DictWriter(stream, fieldnames=list(rows[0]), lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return stream.getvalue().encode()


if __name__ == "__main__":
    options = ArgumentParser(description=__doc__)
    options.add_argument("--capture", action="store_true")
    build = options.parse_args().capture
    if build:
        pack()
    rows = list(counts(CACHE if build else HERE))
    if build:
        (CACHE / "water.csv").write_bytes(csv_bytes(rows))
    else:
        assert csv_bytes(rows) == (HERE / "water.csv").read_bytes()
    data = aggregate(rows)
    for name, v in data.items():
        print(name, dict(v))
    print("Keep the clip", selected(data))
