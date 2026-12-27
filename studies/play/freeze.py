"""Verify the browser renderer, evaluation poses and pre-scoring decisions."""

from hashlib import sha256
import json
from pathlib import Path
import sys

from angles import poses

BASE = Path(__file__).resolve().parent
ROOT = BASE.parents[1]
LOCK = BASE / "renderer-lock.json"
CHOICE = ROOT / "web/bar/choice.js"
NAMES = ("engine", "limited", "isotropic", "directional")
FILES = """web/bar/studio.js web/bar/optics.js web/bar/mirrors.js web/bar/shadow.js web/bar/still.js web/bar/surface.js web/bar/footprint.js web/bar/pour.js web/bar/shot.js web/bar/dye.js studies/play/harness.js studies/play/replay.mjs studies/play/views.json skills/realism-lab/scripts/input.mjs skills/realism-lab/scripts/advect.mjs studies/play/angles.py studies/play/truth.py studies/play/measure.py studies/play/image-plan.md studies/play/glint-plan.md studies/play/freeze.py""".split()


def digest(file):
    body = file.read_bytes()
    if file.suffix in {".js", ".mjs", ".py", ".json", ".md"}:
        body = body.replace(b"\r\n", b"\n")
    return sha256(body).hexdigest()


def sheet():
    assets = ROOT / "docs/play/bar"
    files = sorted(p.name for p in assets.iterdir())
    if len(files) != 9:
        raise ValueError("Expected nine in-game assets")
    deps = json.loads((ROOT / "package.json").read_bytes())["devDependencies"]
    angles = {
        k: sha256((json.dumps(poses(k), indent=2) + "\n").encode("ascii")).hexdigest()
        for k in ("dev", "test", "glint")
    }
    return {
        "scope": "Render candidates and acquisition, before any track or neighboring-pose score. SHA-256 over raw data, UTF-8 LF for text.",
        "decision": "Only web/bar/choice.js may change from its development value 2. Use the track rule before the stills. Each track render overrides this integer.",
        "filters": list(NAMES),
        "lights": {
            "full": {},
            "room": {"useFill": 0, "localMirrors": 0, "ambientOcclusion": 0},
            "environment": {"useFill": 0},
            "global": {"localMirrors": 0},
            "point": {"softShadows": 0},
            "pinhole": {"lens": 0},
            "plain": {"detail": 0},
            "open": {"ambientOcclusion": 0},
            "batch": {"coordinates": 0},
            "flat": {"crystal": 0},
        },
        "primary": "RGB mean absolute difference, 16 samples for the stills. A single current frame for each position on the four tracks.",
        "notes": "Two extra exploratory contrasts keep the paint in the merged frame or remove the apparent shift through the gauge crystal.",
        "packages": {k: deps[k] for k in ("three", "playwright", "esbuild")},
        "sources": {k: digest(ROOT / k) for k in sorted(FILES)},
        "assets": {k: digest(assets / k) for k in files},
        "poses": angles,
    }


def verify(selected=None):
    lock = json.loads(LOCK.read_bytes())
    if lock != sheet():
        raise ValueError("Study inputs have changed")
    candidates = range(4) if selected is None else [NAMES.index(selected)]
    if not any(
        CHOICE.read_text(encoding="utf8") == f"export const selected = {i}\n"
        for i in candidates
    ):
        raise ValueError("Filter must be the selected integer")
    return lock


if __name__ == "__main__":
    if sys.argv[1:] == ["--record"]:
        with LOCK.open("xb") as f:
            f.write((json.dumps(sheet(), indent=2) + "\n").encode())
    elif len(sys.argv) != 1:
        raise SystemExit("Use freeze.py without arguments to check a registered study")
    print(
        len(verify()["sources"]),
        "fixed source and protocol files,",
        len(verify()["assets"]),
        "baked assets",
    )
