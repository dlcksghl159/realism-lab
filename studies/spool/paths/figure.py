"""A plotting script for the touch task. The presses below are aggregates."""

from score import BASE, rows


def illustration():
    first = [
        r
        for r in rows("rates")
        if r["device"] == "TOUCH"
        and r["subset"] == "all"
        and r["measure"] == "peak"
        and r["block"] == "1"
    ]
    timing = [r for r in rows("onset") if r["block"] == "1" and r["device"] == "TOUCH"]
    result = [
        """<svg xmlns="http://www.w3.org/2000/svg" width="940" height="580" viewBox="0 0 940 580" role="img" aria-labelledby="t d">
<title id="t">One fewer false drag, a later start</title>
<desc id="d">Touch block one. Increasing the radius from 48 to 64 reduces points called drags from 42 to 41. The median extra wait relative to a limit of six goes from 67 to 83 milliseconds. No prescribed drags are lost at any of these settings.</desc>
<style>text{font:18px Arial,sans-serif;fill:#263433}.small{font-size:16px;fill:#565850}.label{font-size:14px;font-weight:bold;letter-spacing:2px;fill:#5a5f56}.num{font:bold 20px monospace;text-anchor:end}.key{font:bold 20px monospace;fill:#224944;text-anchor:middle}</style>
<rect width="940" height="580" fill="#fbf6e9"/>
<path fill="#163e37" d="M0 0H940V112H0z"/>
<text x="40" y="36" class="label" style="fill:#e6c995">TOUCH   /   SECOND BLOCK   /   PEAK TRAVEL</text>
<text x="38" y="85" style="font:39px Georgia,serif;fill:#fff6dc">One fewer false drag, a later start</text>
<text x="40" y="152" class="label">LIMIT</text>
<text x="148" y="152" class="label">POINTS CALLED DRAGS</text>
<text x="525" y="152" class="label">MEDIAN TIME ADDED ON DRAGS</text>
<text x="40" y="176" class="small">XY units</text><text x="148" y="176" class="small">Out of 10,871 pointing trials</text>
<text x="525" y="176" class="small">Across 10,464 drags, relative to a limit of 6</text>
<path d="M40 193H900" stroke="#9f9b88"/>
<rect x="28" y="395" width="885" height="98" rx="8" fill="#f1e6cc"/>"""
    ]
    assert len(timing) == 6
    for i, sample in enumerate(timing):
        (entry,) = (r for r in first if r["limit"] == sample["cut"])
        assert int(entry["points"]) == 10871 and int(entry["drags"]) == int(sample["seen"]) == 10464
        assert int(entry["missed_drags"]) == 0
        p = int(entry["misread_points"])
        t = int(sample["added_p50"])
        y = 220 + i * 50
        result.append(f'''<g transform="translate(0 {y})">
<text x="66" y="7" class="key">{sample["cut"]}</text>
<rect x="148" y="-7" height="14" width="255" fill="#e3dece" rx="2"/>
<rect x="148" y="-7" height="14" width="{p * 0.24:.2f}" fill="#12766d" rx="2"/>
<text x="468" y="7" class="num">{p:,}</text>
<rect x="525" y="-7" height="14" width="268" fill="#e3dece" rx="2"/>
<rect x="525" y="-7" height="14" width="{t * 3.18:.2f}" fill="#b24e28" rx="2"/>
<text x="894" y="7" class="num">{t} ms</text></g>''')
    result.append("""<text x="40" y="528">All six limits admit every recorded drag here. Only the first admits a 9-unit move.</text>
<text x="40" y="556" class="small">From Findlater &amp; Zhang (ASSETS 2020) · New analysis by Realism Lab · CC BY 4.0</text>
</svg>""")
    return "\n".join(result) + "\n"


if __name__ == "__main__":
    (BASE / "movement.svg").write_bytes(illustration().encode("utf8"))
