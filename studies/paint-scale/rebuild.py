"""Replace this study's generated artifacts on explicit request."""

from pathlib import Path
import sys

sys.dont_write_bytecode = True

from bird import MATERIAL, obj
from chart import diagram, rolled
from measure import measurements, tsv
from paint import SIZE, atlas
from render import picture, png


def main():
    if sys.argv[1:] != ["--write"]:
        raise SystemExit("Pass --write to regenerate the bird, tables and illustrations.")
    here = Path(__file__).resolve().parent
    rows = measurements()
    text = {f"{key}.tsv": tsv(key, data) for key, data in rows.items()}
    text["cells.svg"] = diagram(rows["screen"])
    text["roll.svg"] = rolled()
    text["saffron.obj"] = obj()
    text["saffron.mtl"] = MATERIAL
    for name, content in text.items():
        (here / name).write_text(content, encoding="utf-8", newline="\n")
    (here / "paint.png").write_bytes(png(*SIZE, b"".join(atlas())))
    (here / "saffron.png").write_bytes(png(*picture()))


if __name__ == "__main__":
    main()
