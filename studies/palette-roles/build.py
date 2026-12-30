"""Explicitly regenerate this study's figures. The read-only checker never calls generate()."""

import argparse
import json
from pathlib import Path

from handoff import build, deck, report
from indexed import decode, encode
from ticket import ticket

HERE = Path(__file__).resolve().parent
START = '<script id="fixtures" type="application/json">'
END = "</script>"


def manifest(cases):
    return json.dumps(cases, ensure_ascii=True, indent=2, sort_keys=True) + "\n"


def body(html):
    if html.count(START) != 1 or END not in html.split(START)[1]:
        raise ValueError("missing fixture block")
    return html.split(START)[1].split(END)[0]


def generate():
    images, cases = build()
    html = (HERE / "index.html").read_text(encoding="utf-8")
    old = body(html)
    assets = HERE / "png"
    assets.mkdir(exist_ok=True)
    for name, picture in images.items():
        (assets / name).write_bytes(encode(picture))
    # Read back the actual indexed files before generating the derivatives.
    readback = {k: decode((assets / k).read_bytes()) for k in images}
    if readback != images:
        raise ValueError("indexed image changed during encoding")
    (HERE / "wiring.json").write_bytes(manifest(cases).encode("utf-8"))
    (HERE / "results.tsv").write_bytes(report(readback, cases).encode("utf-8"))
    (HERE / "ticket.png").write_bytes(encode(ticket(readback, cases)))
    fresh = html.replace(START + old + END, START + deck(readback, cases) + END)
    for path in (HERE / "index.html", HERE.parents[1] / "docs/snowline/index.html"):
        path.write_bytes(fresh.encode("utf-8"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Replace generated study files")
    if parser.parse_args().write:
        generate()
    else:
        parser.print_help()
