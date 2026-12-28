"""Check that the demos use the published routing and mixer verbatim."""

import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WEB = ROOT / "docs/media/echo"
LIB = ROOT / "skills/realism-lab/scripts"


def run(write):
    WEB.mkdir(parents=True, exist_ok=True)
    for name in ("pan", "hearing"):
        source = (LIB / (name + ".mjs")).read_bytes()
        target = WEB / (name + ".js")
        if write:
            target.write_bytes(source)
        if source != target.read_bytes():
            raise ValueError(f"Stale copy of {name}")
        print(name, len(source))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    run(p.parse_args().write)
