"""Convert EXR captures to the reduced, linear-light inputs shipped with this study."""

import hashlib
import io
import json
import zipfile

import numpy as np
import OpenEXR

from data import CACHE, SNAPSHOT

FOLDER = CACHE / "window"
FILES = ("gray", "chrome", "scene", "repeat")


def attributes(kind, i, mode):
    instrument = mode in FILES[:2]
    j = i - 16 if i >= 16 else i
    m = 3 if i >= 16 else 4
    a, e = (-33, 26) if i >= 16 else (-45, 20)
    return dict(
        azimuth=a + 24 * (j % m),
        elevation=e + 12 * (j // m),
        index=i,
        source=kind,
        angle=1.0 if kind == "sharp" else 32.0,
        image=mode,
        denoise=not instrument,
        samples=384 if instrument else 96,
        seed=18427 if mode == "repeat" else 11537,
        clamp=0.0,
    )


def frame(kind, i, mode):
    """The renderer writes scene-linear RGB EXRs with no alpha."""
    folder = FOLDER / kind / f"{i:02}"
    info = json.loads((folder / (mode + ".json")).read_bytes())
    assert info == attributes(kind, i, mode)
    with OpenEXR.File(str(folder / (mode + ".exr"))) as f:
        rgb = f.channels()["RGB"].pixels.copy()
    assert rgb.dtype == np.float32 and np.isfinite(rgb).all()
    assert rgb.shape == ((192, 192, 3) if mode in FILES[:2] else (648, 1152, 3))
    return np.maximum(rgb, 0.0)


def field(kind, i, mode):
    rgb = frame(kind, i, mode).astype(np.float64)
    probe = mode in FILES[:2]
    side = 12 if probe else 4
    h, w, c = rgb.shape
    avg = rgb.reshape(h // side, side, w // side, side, c).mean(axis=(1, 3))
    values = avg.astype("<f4" if probe else "<f2")
    assert np.isfinite(values).all()
    return values


def add(z, name, data):
    buf = io.BytesIO()
    np.lib.format.write_array(buf, np.ascontiguousarray(data), version=(1, 0), allow_pickle=False)
    entry = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0))
    entry.compress_type = zipfile.ZIP_DEFLATED
    entry.create_system = 3
    entry.external_attr = 0o100644 << 16
    z.writestr(entry, buf.getvalue())


def archive(kind):
    output = SNAPSHOT / f"window-{kind}.zip"
    with zipfile.ZipFile(output, "w") as z:
        for i in range(25):
            for m in FILES:
                if m == "repeat" and i < 16:
                    continue
                add(z, f"{i:02}/{m}.npy", field(kind, i, m))
    print(kind, output.stat().st_size, hashlib.sha256(output.read_bytes()).hexdigest())


def sample(kind, i):
    """A tiny directly usable input folder for the skill command line."""
    from light_match import rank

    example = CACHE / "example"
    example.mkdir(exist_ok=True, parents=True)
    with zipfile.ZipFile(SNAPSHOT / f"window-{kind}.zip") as src:
        for j in [*range(16), i]:
            folder = example / ("target" if j == i else f"{j:02}")
            folder.mkdir(exist_ok=True)
            for mode in FILES[:2]:
                (folder / (mode + ".npy")).write_bytes(src.read(f"{j:02}/{mode}.npy"))
    print(rank(example, "blend"))
    with zipfile.ZipFile(SNAPSHOT / "probe-example.zip", "w") as z:
        for path in sorted(example.glob("*/*.npy")):
            add(z, path.relative_to(example.parent).as_posix(), np.load(path, allow_pickle=False))


if __name__ == "__main__":
    import sys
    from data import ROOT

    sys.path.insert(0, str(ROOT / "skills" / "realism-lab" / "scripts"))
    for kind in ["broad", "sharp"]:
        archive(kind)
    sample("sharp", 20)
