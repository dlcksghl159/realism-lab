"""Pack exact per-frame scoring regions for a browser overlay and verify their areas."""

import argparse
import zlib

from layout import ROOT, CASES, RUN, SNAPSHOT, W, H, FRAMES, WARM, SOURCES
from analyze import table

MEDIA = ROOT / "docs" / "media" / "motion"
REGIONS = ("guard", "transition")
PLANE = H * W // 8


def check(raw, folder, case):
    records = table(folder, case)
    if len(raw) != (FRAMES - WARM) * PLANE * 2:
        raise ValueError("Wrong mask length")
    for i in range(WARM, FRAMES):
        for j, key in enumerate(REGIONS):
            offset = ((i - WARM) * 2 + j) * PLANE
            count = int.from_bytes(raw[offset : offset + PLANE], "big").bit_count()
            if count != records[i, 0, "current", key][0]:
                raise ValueError(f"Area mismatch {case}/{i}/{key}")
    return True


def pack(case):
    import numpy as np
    from inputs import load_frame
    from resolve import reduce_source

    raw = bytearray()
    old = None
    for i in range(WARM - 1, FRAMES):
        if i == WARM - 1 or case != "still":
            sample = load_frame(SOURCES, case, i)
            _, now, guard = reduce_source(sample)
        if old is not None:
            transition = np.abs(now - old) >= 3
            for mask in (guard, transition):
                raw.extend(np.packbits(mask, bitorder="little").tobytes())
        old = now
    check(raw, RUN, case)
    return zlib.compress(raw, 9)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--pack", action="store_true", help="Write four .bin files from fresh geometry")
    opts = p.parse_args()
    for name in CASES:
        path = MEDIA / (name + ".bin")
        if opts.pack:
            path.write_bytes(pack(name))
        stored = path.read_bytes()
        check(zlib.decompress(stored), RUN if opts.pack else SNAPSHOT, name)
        print(name, len(stored), "bytes, all 126 areas agree", flush=True)
