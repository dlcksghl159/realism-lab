"""Build uncompressed CPU references for the WebGL transport test in .local only."""

import hashlib
import json

from bar.advect import grid
from data import CACHE
from transport import case
from correction import NEW, fresh, trace, NAMES

OUT = CACHE / "gpu"
N = 160
KEYS = ("truth", *NAMES)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    files = {}

    def write(name, values, format):
        buf = values.astype(format).tobytes()
        (OUT / name).write_bytes(buf)
        files[name] = hashlib.sha256(buf).hexdigest()

    write("start.f32", fresh(*grid(N)), "<f4")
    for n in (512, 1024):
        write(f"bands-{n}.f32", fresh(*grid(n))[2], "<f4")
    for motion in NEW[2]:

        def save(q, *values):
            for name, v in zip(KEYS, values):
                write(f"{motion}-{q}-{name}.f64", v, "<f8")

        list(case(N, 64, motion, save, True, NEW[3], fresh, trace))
    assert len(files) == 35
    (OUT / "inputs.json").write_bytes((json.dumps(files, indent=2) + "\n").encode())
    print(
        "Prepared 96 CPU method fields, initial values, 32 analytic answers, and two timing inputs"
    )


if __name__ == "__main__":
    main()
