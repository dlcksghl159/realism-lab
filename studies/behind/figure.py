"""Plan and replay charts in original fixture units."""

from pathlib import Path

INK, GOLD, MINT, RED = "#122f3a", "#ffd17c", "#82efd5", "#ffa18a"


def line(points, color, dashed=False):
    dash = ' stroke-dasharray="9 6"' if dashed else ""
    path = " ".join(f"{x:.2f},{y:.2f}" for x, y in points)
    return f'<polyline points="{path}" stroke="{color}" stroke-width="4" fill="none"{dash}/>'


def draw(early, late, raw, short):
    # Left axis from 23 to 43 degrees. Right axis from 0 to 1,600 mm.
    def turn(values):
        return [
            (86 + i * 440 / (len(values) - 1), 308 - 11 * (a - 23))
            for i, a in enumerate(values)
        ]

    def miss(values):
        return [
            (653 + i * 318 / (len(values) - 1), 308 - 220 * a / 1600)
            for i, a in enumerate(values)
        ]

    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="402" viewBox="0 0 1040 402"
 font-family="Arial,Helvetica,sans-serif" fill="#fff4de" font-size="18" role="img" aria-labelledby="title desc">
<title id="title">When to turn and how the lamp plays back</title>
<desc id="desc">An early turn stays below the 35 degree swivel stop. The delayed turn
needs 42 degrees. Between keys 79 and 80 blending the stored yaw through zero sends
the lamp over a metre away. Taking the short arc keeps the spot on the mark.</desc>
<rect width="1040" height="402" rx="20" fill="{INK}"/>
<path d="M558 27 V375" stroke="#4f6972"/>
<g font-size="24" font-weight="bold">
 <text x="30" y="43">Swivel needed to hit center</text>
 <text x="591" y="43">Spot error between keys 79 and 80</text>
</g>
<rect x="159.33" y="88" width="183.34" height="220" fill="#204e51"/>
<rect x="653" y="301.125" width="318" height="6.875" fill="#386964"/>
<g stroke="#55727a" fill="none">
 <path d="M86 110 H526 M86 286 H526 M86 88 V308 H526 V88 M653 88 H971 V308 H653 Z"/>
 <path d="M159.33 88 V314 M342.67 88 V314 M812 88 V312" stroke-dasharray="4 5"/>
</g>
<path d="M86 176 H526" stroke="{GOLD}" stroke-width="2" stroke-dasharray="6 5"/>
<g text-anchor="middle">
 <text x="251" y="78" fill="{MINT}">Mark held close</text>
 <text x="86" y="335">0 s</text><text x="159" y="335">0.2</text>
 <text x="343" y="335">0.7</text><text x="526" y="335">1.2</text>
 <text x="653" y="335">0 ms</text><text x="812" y="335">8.33</text>
 <text x="971" y="335">16.67</text>
</g>
<g text-anchor="end">
 <text x="75" y="116">41°</text><text x="75" y="182" fill="{GOLD}">35°</text>
 <text x="75" y="292">25°</text><text x="641" y="94">1.6 m</text>
 <text x="641" y="314">0</text>
</g>
{line(turn(early), MINT)}
{line(turn(late), RED, True)}
{line(miss(raw), RED, True)}
{line(miss(short), MINT)}
<text x="812" y="79" text-anchor="middle" fill="{RED}">{max(raw):,.0f} mm</text>
<g stroke-width="4" fill="none">
 <path d="M50 372 h43 M601 372 h43" stroke="{MINT}"/>
 <path d="M292 372 h43 M816 372 h43" stroke="{RED}" stroke-dasharray="9 6"/>
</g>
<text x="105" y="378">Start at 0.2 s</text><text x="347" y="378">Start at 0.7 s</text>
<text x="656" y="378">Short arc</text><text x="871" y="378">Raw yaw</text>
</svg>
"""


if __name__ == "__main__":
    from check import experiment

    Path(__file__).with_name("behind.svg").write_text(
        experiment(), encoding="utf-8", newline="\n"
    )
