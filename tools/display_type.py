"""Rebuild the two static heading cuts used in Reedlight and on the home page.

Run with fonttools[woff] 4.63 and Brotli, from a checkout with the OFL
font in docs/fonts. The retained copyright and OFL license still apply.
"""

from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


DIR = Path(__file__).resolve().parents[1] / "docs/fonts"


def build(cut, weight, size, soft):
    source = TTFont(DIR / "fraunces.woff2", recalcTimestamp=False)
    coords = {"opsz": size, "wght": weight, "SOFT": soft, "WONK": 1}
    font = instantiateVariableFont(source, coords)
    assert "fvar" not in font
    names = font["name"]
    family = "Lab " + cut
    ps = family.replace(" ", "")
    for key, value in [
        (1, family),
        (2, "Regular"),
        (3, "1.000;LAB;" + ps),
        (4, family),
        (6, ps),
    ]:
        names.removeNames(nameID=key)
        names.setName(value, key, 3, 1, 0x409)
    font["OS/2"].usWeightClass = weight
    font.recalcTimestamp = False
    font.flavor = "woff2"
    dest = DIR / ("lab-" + cut.lower() + ".woff2")
    font.save(dest)
    result = TTFont(dest)
    assert result.getBestCmap() == source.getBestCmap()
    assert result["name"].getDebugName(0) == source["name"].getDebugName(0)
    print(dest.name, dest.stat().st_size)


if __name__ == "__main__":
    build("Display", 590, 92, 25)
    build("Book", 450, 48, 8)
