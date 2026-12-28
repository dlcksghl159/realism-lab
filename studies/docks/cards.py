"""Independent integer replay of the tree-card envelopes and change residuals."""

from argparse import ArgumentParser
import gzip
from hashlib import sha256
from pathlib import Path
from struct import Struct

import bend_score as hold
import canopy_score as first

HERE = Path(__file__).resolve().parent
VIEWS = [0, 1, 2, 4, 8, 12, 16, 20, 30, 45, -1, -2, -4, -8, -12, -16, -20, -30, -45]
FRESH = [0, 7, 11, 15, 19, 23, -7, -11, -15, -19, -23]
NAMES = ("reference", "flat", "layers", "bend", "atlas", "warp", "cut", "warpcut")
BITS = {
    2: "b4c890d2e0082a30f9feb93270915e901839838f6dd53bb74a156c17115cfdff",
    4: "65ef74c2046fa473f8661bbe00d88df2eac40dd885027022be9c4fc875cd3db0",
}


def save_bent():
    import bend

    data = bytearray()
    for tree in range(12):
        for angle, size, images in bend.frames(tree):
            for name in NAMES:
                data.extend(images[name].astype("<u4").tobytes())
    print(len(data), sha256(data).hexdigest())
    bend.CACHE.mkdir(exist_ok=True, parents=True)
    (bend.CACHE / "cards.u32.gz").write_bytes(gzip.compress(data, 8, mtime=0))


def sums(buf, density, size):
    # Each byte in a scanline holds eight consecutive samples, MSB first.
    k = 352 * density // size
    line = 176 * density // 8
    # Use one table lookup per byte for k <= 8. A 4x reference can use k=16.
    width = min(8, k)
    mask = (1 << width) - 1
    table = [
        tuple(((v >> i) & mask).bit_count() for i in range(8 - width, -1, -width))
        for v in range(256)
    ]
    for start in range(0, len(buf), line * k):
        stripe = buf[start : start + line * k]
        columns = (
            sum(bucket)
            for x in range(line)
            for bucket in zip(*(table[v] for v in stripe[x::line]), strict=True)
        )
        if k == 16:
            yield from (a + b for a, b in zip(columns, columns, strict=True))
        else:
            yield from columns


def compare(truth, measures, memory):
    last, before, delta = memory or (0, 0, {})
    errors = {
        k: [x - y for x, y in zip(v, truth, strict=True)] for k, v in measures.items()
    }
    changes = {
        k: sum(abs(x - y) for x, y in zip(w, delta[k], strict=True)) if before else -1
        for k, w in errors.items()
    }
    return (last, before, errors, changes)


def shapes(all_rows=False):
    records = {
        (r["density"], r["tree"], r["angle"], r["size"]): r for r in first.samples()
    }
    checked = 0
    for density, sizes in ((2, (352, 176, 88, 44)), (4, (88,))):
        bits = gzip.decompress((HERE / f"canopy-{density}.bin.gz").read_bytes())
        assert sha256(bits).hexdigest() == BITS[density]
        plane = 176 * 384 * density * density // 8
        offset = 0
        for tree in range(6):
            prev = {}
            for yaw in VIEWS:
                raw = [
                    bits[offset + j * plane : offset + (j + 1) * plane]
                    for j in range(3)
                ]
                offset += plane * 3
                if yaw == 0:
                    assert raw[0] == raw[1] == raw[2]
                areas = [int.from_bytes(b, "big").bit_count() for b in raw]
                for size in sizes:
                    r = records.pop((density, tree, yaw, size))
                    assert areas == [r[k] for k in ("reference", "flat", "layers")]
                    if not all_rows and (
                        tree != 1 or yaw not in (12, 16) or size > 176
                    ):
                        continue
                    truth, flat, layers = [list(sums(b, density, size)) for b in raw]
                    assert len(truth) == (size // 2) * (size * 384 // 352)
                    key = (size, yaw < 0)
                    last, before, err, changes = compare(
                        truth, {"flat": flat, "layers": layers}, prev.get(key)
                    )
                    if all_rows or yaw == 16:
                        assert (last, before) == (r["last_angle"], r["previous"])
                    for k in err:
                        assert r[k + "_loss"] == sum(map(abs, err[k]))
                        if all_rows or yaw == 16:
                            assert r[k + "_change"] == changes[k]
                    if yaw:
                        prev[key] = (yaw, sum(truth), err)
                    checked += 1
        assert offset == len(bits)
    assert not records
    return checked


def bent(data, all_rows=False):
    records = hold.read()
    offset = 0
    count = 0
    for tree in range(12):
        prev = {}
        for yaw in FRESH:
            for size in (88, 176):
                width = size // 2
                block = Struct("<" + "I" * (width * size * 384 // 352))
                arrays = {
                    name: block.unpack_from(data, offset + i * block.size)
                    for i, name in enumerate(NAMES)
                }
                offset += len(NAMES) * block.size
                if not all_rows and tree not in (0, 11):
                    continue
                truth = arrays.pop("reference")
                if not yaw:
                    assert all(
                        v == truth
                        for k, v in arrays.items()
                        if k not in ("cut", "warpcut")
                    )
                for a, b in (("atlas", "cut"), ("warp", "warpcut")):
                    assert set(arrays[b]) <= {0, 65536}
                    # One quantum of uncertainty for values rounded before archiving.
                    assert all(
                        abs(x - 0.355 * 65536) <= 0.5 or (x >= 0.355 * 65536) == bool(y)
                        for x, y in zip(arrays[a], arrays[b], strict=True)
                    )
                key = (size, yaw < 0)
                last, before, err, changes = compare(truth, arrays, prev.get(key))
                area = sum(truth)
                for name in arrays:
                    r = records.pop((tree, yaw, size, name))
                    assert (
                        area,
                        sum(arrays[name]),
                        sum(map(abs, err[name])),
                        last,
                        before,
                        changes[name],
                    ) == tuple(
                        r[k]
                        for k in (
                            "reference",
                            "ink",
                            "loss",
                            "previous_angle",
                            "previous",
                            "change",
                        )
                    )
                    count += 1
                if yaw:
                    prev[key] = (yaw, area, err)
    assert len(data) == offset
    if all_rows:
        assert not records
    return count


if __name__ == "__main__":
    p = ArgumentParser(description=__doc__)
    p.add_argument("--capture", action="store_true")
    args = p.parse_args()
    if args.capture:
        save_bent()
    else:
        print("First experiment", shapes(True))
        print(
            "Held-out trees",
            bent(gzip.decompress((HERE / "cards.u32.gz").read_bytes()), True),
        )
