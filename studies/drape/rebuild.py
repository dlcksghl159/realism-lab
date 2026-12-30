"""Regenerate only this study's tables and figures on explicit request."""

from pathlib import Path
import sys

sys.dont_write_bytecode = True

from figures import bowed, swings
from measure import measurements, tsv
from preview import png, render


def main():
    if sys.argv[1:] != ["--write"]:
        raise SystemExit("Pass --write to replace the generated files beside this script.")
    here = Path(__file__).resolve().parent
    rows, history = measurements()
    images, rgb = render()
    text = {key + ".tsv": tsv(key, data) for key, data in rows.items()}
    text["pixels.tsv"] = images
    text["swing.svg"] = swings(history)
    text["bow.svg"] = bowed(rows["bend"])
    for name, content in text.items():
        (here / name).write_text(content, encoding="utf-8", newline="\n")
    (here / "cuff.png").write_bytes(png(*rgb))


if __name__ == "__main__":
    main()
