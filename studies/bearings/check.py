"""Check the saved runs, the plotted geometry, and the distinction between an angle and a point."""
from math import isclose, hypot
from pathlib import Path
import xml.etree.ElementTree as ET

import first
import second


def diagram():
    doc = ET.parse(Path(__file__).with_name("chart.svg"))
    xy = [(int(n.attrib["x"]), int(n.attrib["y"]))
          for n in doc.iter("{http://www.w3.org/2000/svg}use") if n.attrib["href"] == "#lamp"]
    assert len(xy) == 2
    for (x, y), dist, expected in zip(xy, (8, 2), ("L", "R")):
        a, b = (x - 378) / 45, (334 - y) / 45
        assert isclose(hypot(a, b), dist)
        assert first.side(a, b) == "L"
        assert first.side((x - 243) / 45, b) == expected
        assert isclose(a / b, -.75)


def main():
    if not __debug__:
        raise SystemExit("Run without -O.")
    first.main()
    second.main()
    rows = list(second.sweep())
    for theta, r, _, point, base, later, crossed in rows:
        assert base[3] == ("R" if crossed else "L")
        # The camera is fixed. A quarter second of lateral drift adds one metre.
        assert later == tuple(first.side(point[0]+dx, point[1]) for dx in (-1, 1))
    results = list(second.split(rows))
    assert results[5][-4:] == (102, 192, 510, 588)
    assert results[6][-4:] == (76, 76, 216, 140)
    assert results[7][-4:] == (0, 0, 0, 0)
    diagram()


if __name__ == "__main__":
    main()
