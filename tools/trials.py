"""Copy the stand-alone studies to Pages or compare the deployed files offline."""
import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = {
    "crowns": "index.html pass.css pass.js landscape.js grove-data.js summary.tsv trace.tsv",
    "postman": "index.html",
    "fireflies": "index.html style.css scene.js pond.js ui.js meter.js poster.webp",
}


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
