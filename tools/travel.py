"""Keep the installed Tap or drag? and public page identical to the portable source."""
import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "web/travel/travel.html"
DESTINATIONS = ("skills/realism-lab/scripts/travel.html", "docs/travel/index.html")


def copies(write=False):
    source = SOURCE.read_bytes().replace(b"\r\n", b"\n")
    source.decode("utf-8")
    if not 1 < len(source) < 150000:
        raise ValueError("Check the size of the portable page")
    for path in DESTINATIONS:
        target = ROOT / path
        if target.is_symlink() or not target.resolve().is_relative_to(ROOT):
            raise ValueError(path)
        if write:
            target.parent.mkdir(exist_ok=True, parents=True)
            target.write_bytes(source)
        if target.read_bytes().replace(b"\r\n", b"\n") != source:
            raise ValueError(f"Rebuild {path} using python tools/travel.py --write")
    print("Travel matches source", len(source), "bytes")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--write", action="store_true")
    copies(p.parse_args().write)
