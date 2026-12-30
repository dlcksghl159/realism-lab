"""Render the hosted editions of standalone games. The local copies work without a server or fonts."""
import argparse
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
PAGES = {
    "crowns": "index.html pass.css pass.js landscape.js grove-data.js summary.tsv trace.tsv",
    "postman": "index.html",
    "fireflies": "index.html style.css scene.js pond.js ui.js meter.js poster.webp",
    "tray": "index.html",
    "glaze": "index.html",
    "treads": "index.html kiln.css words.js view.js track.js art.js",
    "caret": "index.html",
    "swatches": "index.html",
    "landfall": "index.html",
    "rowing": "index.html",
    "almanac": "index.html",
    "shuttle": "index.html loom.css print.js loom.js meter.js words.js view.js",
    "portraits": "index.html studio.css poses.js construction.js portrait.js viewer.js pilot.webp",
    "line-audio": "index.html",
    "arcade-keys": "index.html",
    "pivots": "index.html paper.css trace.js motion.js orchard.js lens.js cab-art.js words.js viewer.js",
}
REGIONS = {"ko": "KR", "ja": "JP", "zh-Hans": "SC", "zh-Hant": "TC"}
NATIVE = {"ko": "한국어", "ja": "日本語", "zh-Hans": "简体中文", "zh-Hant": "繁體中文"}


def text(name, *args):
    return (ROOT / "studies" / name).joinpath(*args).read_text(encoding="utf8")


def inventory():
    entries = {k: [v] for k, v in NATIVE.items()}
    for name in PAGES:
        if name in ("pivots", "shuttle", "treads"):
            # A flat, quoted object per locale. Fail if the source changes its shape.
            data = dict(re.findall(
                r"^  '?([\w-]+)'?: \{\n(.*?)^  \},?", text(name, "words.js"), re.S | re.M
            ))
            assert len(data) == 9
        else:
            src = text(name, "index.html")
            match = re.search(r'<script [^>]*application/json[^>]*>(.*?)</script>', src, re.S)
            data = json.loads(match[1])
        for tag in REGIONS:
            entries[tag].append(json.dumps(data[tag], ensure_ascii=False))
    return {
        k: {ord(c) for c in "".join(values) if ord(c) >= 0x2E80}
        for k, values in entries.items()
    }


def style():
    lines = ["<style data-study>"]
    for tag, region in REGIONS.items():
        file = f"reed-{region.lower()}-study.woff2"
        family = f'"Reed Study {region}"'
        lines.extend((
            f"@font-face {{ font-family: {family}; src: url(../fonts/{file}) format('woff2'); "
            "font-display: swap; unicode-range: U+2E80-FFFF }",
            f":where(body, body *):lang({tag}) {{ font-family: {family}, system-ui, sans-serif !important }}",
            f"body :is(h1,h2,h3):lang({tag}) {{ font-family: {family}, Georgia, serif !important }}",
        ))
    return "\n".join([*lines, "</style>", ""])


def hosted(src):
    if "Content-Security-Policy" in src:
        # Keep the offline version closed. Allow the four local faces on the hosted version.
        rule = "default-src 'none';"
        assert src.count(rule) == 1
        src = src.replace(rule, rule + " font-src 'self';")
    if 'rel="icon"' not in src:
        src = src.replace("</head>", (
            '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' '
            'viewBox=\'0 0 32 32\'%3E%3Crect width=\'32\' height=\'32\' rx=\'6\' fill=\'%23153239\'/%3E'
            '%3Cpath d=\'M16 3L20 12L29 16L20 20L16 29L12 20L3 16L12 12Z\' fill=\'%23ffc569\'/'
            '%3E%3C/svg%3E">\n</head>'
        ))
    assert src.count("</head>") == 1
    return src.replace("</head>", style() + "</head>")


def verify(write=False):
    checked = 0
    for name, files in PAGES.items():
        for filename in files.split():
            data = (ROOT / "studies" / name / filename).read_bytes()
            target = ROOT / "docs" / name / filename
            if filename.endswith((".html", ".js", ".css", ".tsv")):
                data = data.replace(b"\r\n", b"\n")
                if b"file:///" in data or b":\\Users\\" in data or b":/Users/" in data:
                    raise SystemExit("Local address in " + filename)
            if filename == "index.html":
                data = hosted(data.decode("utf8")).encode("utf8")
            if write:
                target.parent.mkdir(exist_ok=True)
                target.write_bytes(data)
            if not target.exists() or target.read_bytes() != data:
                raise SystemExit("Run python tools/trials.py --write for " + str(target.relative_to(ROOT)))
            checked += 1
    print("Matched", checked, "files from", len(PAGES), "stand-alone demonstrations to Pages.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Update the published copies")
    verify(parser.parse_args().write)
