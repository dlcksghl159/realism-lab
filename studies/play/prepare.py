"""Reconstruct the local, OFL-licensed font for the Blender build only."""

from pathlib import Path
from hashlib import sha256
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / ".local" / "bar-play"


def main():
    CACHE.mkdir(exist_ok=True, parents=True)
    source = ROOT / "docs" / "fonts" / "barlow.woff2"
    font = TTFont(source, recalcTimestamp=False)
    assert font["name"].getDebugName(6) == "BarlowCondensed-SemiBold"
    assert set(map(ord, "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZº—")) <= set(
        font.getBestCmap()
    )
    font.flavor = None
    font.save(CACHE / "barlow.ttf")
    print("Barlow Condensed", sha256(source.read_bytes()).hexdigest())


if __name__ == "__main__":
    main()
