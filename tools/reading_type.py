"""Build the small regional typefaces for the game, film, 3D viewer and Godot comparisons.

Install fonttools[woff] 4.63 and Brotli. Run with --fetch once for upstream OTFs.
Local inputs live under .local/reed/type. Output faces stay under the SIL OFL.
"""

from argparse import ArgumentParser
from hashlib import sha256
import json
from pathlib import Path
from urllib.request import urlopen
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".local/reed/type"
SOURCE = ROOT / "web/reed"
OUT = ROOT / "docs/fonts"
PIN = "f8d157532fbfaeda587e826d4cd5b21a49186f7c"
LANGUAGES = {"ko": "KR", "ja": "JP", "zh-Hans": "SC", "zh-Hant": "TC"}


def source(family, region, fetch):
    style = "Regular" if family == "Sans" else "Medium"
    key = f"Noto{family}{region}-{style}.otf" if region else family + "-LICENSE"
    rel = f"{family}/SubsetOTF/{region}/{key}" if region else family + "/LICENSE"
    f = CACHE / key
    if fetch and not f.is_file():
        url = f"https://raw.githubusercontent.com/notofonts/noto-cjk/{PIN}/{rel}"
        with urlopen(url, timeout=75) as response:
            data = response.read()
            if region and data[:4] != b"OTTO":
                raise ValueError(key)
            f.write_bytes(data)
    return f


def read(locale):
    def load(k):
        return json.loads(
            (SOURCE / "words" / (k + ".json")).read_text(encoding="utf-8")
        )

    all_words = load(locale) | load("view")[locale]

    def codes(words):
        return {ord(c) for c in words if ord(c) >= 0x2E80}

    comparison = load("transfer")[locale]
    fields = [load(locale), load("view")[locale], comparison, load("desk")[locale]]
    body = codes(json.dumps(fields, ensure_ascii=False))
    # Both the subheadings of the film and the larger names in the model.
    headings = {"intro", "movie", "compare", "subject"}
    import re

    html = (SOURCE / "film.html").read_text(encoding="utf-8")
    for heading in re.findall(r"<h[12]\b.*?</h[12]>", html, re.S):
        headings.update(re.findall(r"\{\{:(\w+)", heading))
    title = codes("".join(all_words[k] for k in headings))
    title |= codes(
        "".join(
            comparison[k] for k in ("title", "watchClock", "watchLight", "watchTuck")
        )
    )
    return body, title


def camera(locale):
    """Separate game cuts keep the Godot comparison's fonts reproducible."""
    words = json.loads(
        (SOURCE / "field" / (locale + ".json")).read_text(encoding="utf-8")
    )
    common = json.loads(
        (SOURCE / "words" / (locale + ".json")).read_text(encoding="utf-8")
    )
    words.update({k: common[k] for k in ("language", "name", "short")})
    headings = {
        "album", "helpTitle", "study", "language", "photo",
        "busy", "lost", "soundOn", "silent",
        *(key[:-4] for key in words if key.endswith("Hint")),
    }

    def codes(keys):
        return {ord(c) for k in keys for c in words[k] if ord(c) >= 0x2E80}

    return codes(words), codes(headings)


def cut(source_path, points, style, region):
    font = TTFont(source_path, recalcTimestamp=False)
    assert not points - set(font.getBestCmap()), (
        source_path.name,
        sorted(points - set(font.getBestCmap())),
    )
    opt = subset.Options()
    opt.name_IDs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17]
    opt.name_languages = ["*"]
    opt.layout_features = []
    engine = subset.Subsetter(options=opt)
    engine.populate(unicodes=points)
    engine.subset(font)
    names = font["name"]
    family = f"Reed {style} {region}"
    ps = family.replace(" ", "")
    for k in [1, 2, 3, 4, 6, 16, 17]:
        names.removeNames(nameID=k)
    for k, v in [
        (1, family),
        (2, "Regular"),
        (3, "1.000;LAB;" + ps),
        (4, family),
        (6, ps),
    ]:
        names.setName(v, k, 3, 1, 0x409)
    cff = font["CFF "].cff
    cff.fontNames[0] = ps
    records = cff.topDictIndex[0]
    records.FamilyName = records.FullName = family
    records.Weight = "Regular"
    if hasattr(records, "FDArray"):
        for i, fd in enumerate(records.FDArray):
            fd.FontName = ps + f"-FD{i}"
    font.flavor = "woff2"
    dest = OUT / f"reed-{region.lower()}-{style.lower()}.woff2"
    font.save(dest)
    result = TTFont(dest)
    assert set(result.getBestCmap()) == points
    for k in [0, 13, 14]:
        assert result["name"].getDebugName(k) and result["name"].getDebugName(
            k
        ) == font["name"].getDebugName(k)
    print(dest.name, len(points), dest.stat().st_size)


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument("--fetch", action="store_true")
    args = p.parse_args()
    CACHE.mkdir(parents=True, exist_ok=True)
    for family in ["Sans", "Serif"]:
        license = source(family, None, args.fetch).read_bytes()
        assert (
            sha256(license).hexdigest()
            == "6a73f9541c2de74158c0e7cf6b0a58ef774f5a780bf191f2d7ec9cc53efe2bf2"
        )
    header = "Noto Sans CJK © 2014-2021 Adobe (http://www.adobe.com/).\nNoto Serif CJK © 2017-2024 Adobe (http://www.adobe.com/).\nRegional subsets for Realism Lab under the same license.\n\n"
    (OUT / "reed-license.txt").write_bytes(header.encode() + license)
    for locale, region in LANGUAGES.items():
        body, title = read(locale)
        cut(source("Sans", region, args.fetch), body, "Text", region)
        cut(source("Serif", region, args.fetch), title, "Book", region)
        copy, plate = camera(locale)
        cut(source("Sans", region, args.fetch), copy, "Camera", region)
        cut(source("Serif", region, args.fetch), plate, "Plate", region)


if __name__ == "__main__":
    main()
