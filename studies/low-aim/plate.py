"""Draw an original plan view from the same floor intersections as the tables."""

from math import atan2, degrees

from rig import BARREL, RADIUS, TAKES, advance, aim, between, cross, horizontal, shot

SCALE = 222
HUB = (274, 226)
PAPER = "#fff5db"
BRASS = "#fcc66a"
INK = "#102b38"
SEA = "#71f6d4"
PINK = "#ff937e"


def point(p):
    return f"{HUB[0] + SCALE * p[0]:.2f},{HUB[1] - SCALE * p[1]:.2f}"


def chest_arc(turn):
    r = 86
    start = point((r / SCALE, 0))
    end = point(advance((0, 0, 0), horizontal(turn), r / SCALE))
    ticks = []
    for angle in range(0, 181, 15):
        v = horizontal(angle)
        a = point(advance((0, 0, 0), v, (r - 3) / SCALE))
        b = point(advance((0, 0, 0), v, (r + 3) / SCALE))
        ticks.append(f'<path d="M{a} L{b}" stroke="{BRASS}" opacity=".55"/>')
    label = point(advance((0, 0, 0), horizontal(turn / 2), 120 / SCALE))
    return (
        "\n".join(ticks)
        + f"""
<path d="M{start} A{r} {r} 0 0 0 {end}" fill="none" stroke="{BRASS}" stroke-width="3"/>
<text transform="translate({label})" text-anchor="middle" y="6" fill="{BRASS}"
 font-size="22" font-weight="bold">{turn:.0f}°</text>"""
    )


def runner(track, pose):
    # A pair of enamel boots, a turning shoulder yoke and a raised lamp.
    boots = []
    for leg, p in enumerate(track.feet):
        boot = point(p)
        y = HUB[1] + (20 if leg else -20)
        boots.append(f"""
<path d="M{HUB[0]} {y} L{boot}" stroke="#66889a" stroke-width="17" stroke-linecap="round"/>
<g transform="translate({boot})">
 <path d="M-15 -9 H15 L27 -4 V5 L15 9 H-15 Z" fill="#a1c2ca" stroke="#09202b" stroke-width="3"/>
 <path d="M10 -7 V7 M16 -5 V5" stroke="#46667a" stroke-width="3"/>
 <circle r="6" fill="#375466"/>
</g>""")
    return (
        "\n".join(boots)
        + f"""
<g transform="translate({point(track.hub)}) rotate({-pose.turn:.2f})">
 <path d="M-15 -38 L7 -44 L24 -17 V17 L7 44 L-15 38 L-23 0 Z"
  fill="#35617a" stroke="#061d26" stroke-width="4"/>
 <path d="M-16 -32 L-4 -32 L-3 32 L-16 32 L-19 0 Z" fill="#7291a3"/>
 <circle cy="39.96" r="12" fill="#183b51" stroke="#91b0bb" stroke-width="3"/>
 <path d="M-5 -16 Q6 -25 29 -15 L38 -6 V6 L29 15 Q6 25 -5 16 Z"
  fill="{BRASS}" stroke="#553924" stroke-width="2"/>
 <path d="M22 -14 L32 -8 V8 L22 14 L25 0 Z" fill="#0a2736"/>
 <path d="M16 -10 H5 M16 -5 H2 M16 0 H1 M16 5 H2 M16 10 H5" stroke="#d2863f" stroke-width="2"/>
 <circle r="6" fill="{PAPER}" stroke="{INK}" stroke-width="2"/>
</g>"""
    )


def panel(index, take, title):
    track = shot()
    pose = aim(track, take)
    source = track.socket(pose.turn)
    muzzle = advance(source, pose.axis, BARREL)
    angle = -degrees(atan2(pose.axis[1], pose.axis[0]))
    end = point(pose.spot(track))
    target = point(track.mark)
    miss = pose.miss(track)
    color = SEA if miss <= RADIUS else PINK
    result = "Center" if miss < 1e-9 else f"{miss * 1000:.0f} mm off"
    beam = f"M{point(muzzle)} L{end}"
    x = 20 + 510 * (index % 2)
    y = 65 + 387 * (index // 2)
    return f"""
<g transform="translate({x} {y})">
 <text x="0" y="36" fill="{INK}" font-size="25" font-weight="700">{title}</text>
 <text x="488" y="36" text-anchor="end" font-size="21" font-weight="700"
  fill="{"#01695f" if miss <= RADIUS else "#9c3525"}">{result}</text>
 <g transform="translate(0 53)">
  <rect width="490" height="316" rx="16" fill="url(#water)"/>
  <rect width="490" height="316" rx="16" fill="url(#deck)"/>
  <path d="M18 226 H471" stroke="#a3c2cf" stroke-opacity=".35" stroke-dasharray="9 8"/>
  <path d="M373 226 H457 M445 218 L457 226 L445 234" stroke="{PAPER}" stroke-width="3" fill="none"/>
  <text x="412" y="253" text-anchor="middle" font-size="17" font-weight="700" fill="{PAPER}">RUN</text>
  {chest_arc(pose.turn)}
{runner(track, pose)}
  <path d="M{point(track.hub)} L{target}" stroke="{PAPER}" stroke-width="2.5" stroke-dasharray="6 6"/>
  <path d="{beam}" fill="none" stroke="{color}" stroke-width="11" opacity=".12"/>
  <path d="{beam}" fill="none" stroke="{color}" stroke-width="3.5"/>
  <path d="M{point(source)} L{point(muzzle)}" stroke="#08212e" stroke-width="20" stroke-linecap="round"/>
  <path d="M{point(source)} L{point(muzzle)}" stroke="{PAPER}" stroke-width="13" stroke-linecap="round"/>
  <g transform="translate({point(source)})">
   <circle r="12" fill="#de904a" stroke="#152c36" stroke-width="3"/>
   <circle r="5" fill="{BRASS}"/>
  </g>
  <g transform="translate({point(muzzle)}) rotate({angle:.2f})">
   <rect x="-6" y="-12" width="11" height="24" rx="3" fill="#476c81" stroke="#09202b" stroke-width="2"/>
   <path d="M4 -8 V8" stroke="{color}" stroke-width="4"/>
  </g>
  <g transform="translate({target})" fill="none" stroke="{PAPER}">
   <circle r="{RADIUS * SCALE:.2f}" stroke-width="2.8"/>
   <path d="M-22 0 H-15 M15 0 H22 M0 -22 V-15 M0 15 V22" stroke-width="2.8"/>
  </g>
  <g transform="translate({end})">
   <circle r="22" fill="{color}" opacity=".12"/>
   <path d="M0 -8 L8 0 L0 8 L-8 0 Z" fill="{color}" stroke="#0c313b" stroke-width="1.5"/>
  </g>
  <g transform="translate(22 286)" stroke="#b6d1d6" stroke-width="2">
   <path d="M0 -5 V5 M0 0 H{SCALE / 4:.1f} M{SCALE / 4:.1f} -5 V5"/>
  </g>
  <text x="89" y="292" font-size="17" fill="#cce2e5">25 cm</text>
 </g>
</g>"""


def draw():
    titles = (
        "Turn the chest",
        "Copy the direction",
        "Stop the turn",
        "Swivel the lamp",
    )
    panels = "".join(panel(i, k, titles[i]) for i, k in enumerate(TAKES))
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 850" width="1040" height="850"
 font-family="Arial, Helvetica, sans-serif" role="img" aria-labelledby="title desc">
<title id="title">Where the shoulder lamp points</title>
<desc id="desc">The runner moves right. From above, the two 135 degree poses
differ by 180 millimetres at the mark. The two 75 degree poses differ by 866 millimetres.</desc>
<defs>
 <linearGradient id="water" x2=".75" y2="1">
  <stop stop-color="#1a4252"/><stop offset="1" stop-color="#0d2431"/>
 </linearGradient>
 <pattern id="deck" width="{SCALE / 4:.1f}" height="{SCALE / 4:.1f}" patternUnits="userSpaceOnUse">
  <path d="M0 55.5 V0 H55.5" stroke="#96c5cb" stroke-opacity=".22" fill="none"/>
  <circle r="2.4" fill="#a4c6d0" opacity=".3"/>
 </pattern>
</defs>
<rect width="1040" height="850" rx="18" fill="#f6efdd"/>
<g fill="{INK}" font-weight="bold" font-size="19">
 <text x="20" y="42" letter-spacing="2">OVERHEAD</text>
 <circle cx="226" cy="35" r="9" stroke="{INK}" stroke-width="2.5" fill="none"/>
 <text x="246" y="42">Mark</text>
 <path d="M356 35 H402" stroke="{INK}" stroke-width="2.5" stroke-dasharray="6 5"/>
 <text x="417" y="42">Game aim</text>
 <path d="M570 35 H613 M613 29 L619 35 L613 41 L607 35 Z" stroke="#01695f" stroke-width="3" fill="#01695f"/>
 <text x="632" y="42">Lamp spot</text>
 <path d="M810 45 A20 20 0 0 1 830 25" stroke="#a65e1d" stroke-width="4" fill="none"/>
 <text x="845" y="42">Chest turn</text>
</g>
<path d="M20 65 H1020" stroke="#c9bda1"/>
{panels}
</svg>
"""


def interval():
    """The 64 substeps after the mark passes directly under the hub."""
    route = {key: [] for key in ("shoulder", "spot", "turn", "swivel")}
    for take in ("turn", "swivel"):
        a, b = [aim(cross(t), take) for t in (0, 1 / 60)]
        for i in range(65):
            u = i / 64
            frame = cross(u / 60)
            pose = between(a, b, u)
            route[take].append(
                f"{534 + u * 450:.2f},{258 - pose.miss(frame) * 900:.2f}"
            )
            if take == "turn":
                for key, point in (
                    ("shoulder", frame.socket(pose.turn)),
                    ("spot", pose.spot(frame)),
                ):
                    route[key].append(
                        f"{239 + point[0] * 550:.2f},{173 - point[1] * 550:.2f}"
                    )
    lines = []
    for key, color in zip(route, (BRASS, PINK, PINK, SEA)):
        points = route[key]
        lines.append(
            f'<polyline fill="none" stroke="{color}" stroke-width="4" points="{" ".join(points)}"/>'
        )
        for i in (0, 32, 64):
            lines.append(
                f'<circle transform="translate({points[i]})" r="6" fill="{color}" stroke="{INK}" stroke-width="2"/>'
            )
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1040 335" width="1040" height="335"
 font-family="Arial, Helvetica, sans-serif" role="img" aria-labelledby="title desc">
<title id="title">Between two keys at 60 Hz</title>
<desc id="desc">The shoulder arcs around the runner. The spot leaves the mark, moves
180 millimetres from its center and returns. The swiveling lamp stays inside.</desc>
<rect width="1040" height="335" rx="18" fill="{INK}"/>
<g fill="{PAPER}" font-size="24" font-weight="bold">
 <text x="30" y="42">Overhead · full turn</text>
 <text x="448" y="42">Distance from the center</text>
</g>
<path stroke="#567585" d="M410 28 V307 M534 96 H984 M534 258 V96 M984 258 V96"/>
<circle cx="239" cy="173" r="{RADIUS * 550}" fill="#345567" stroke="{PAPER}" stroke-width="2"/>
<path d="M268 173 H285" stroke="{PAPER}"/>
<rect x="534" y="213" width="450" height="45" fill="#1c514e"/>
<path d="M534 213 H984 M759 96 V258" stroke="#b4d1d1" stroke-opacity=".75" stroke-dasharray="5 6"/>
<g fill="{PAPER}" font-size="19">
 <text x="260" y="81" fill="{BRASS}">Shoulder</text>
 <text x="32" y="180" fill="{PINK}">Spot</text>
 <text x="292" y="180">Mark</text>
 <text x="275" y="279" fill="{BRASS}">End</text>
 <text x="518" y="102" text-anchor="end">180 mm</text>
 <text x="518" y="220" text-anchor="end">50</text>
 <text x="518" y="265" text-anchor="end">0</text>
 <text x="535" y="299">Key</text>
 <text x="759" y="299" text-anchor="middle">8.33 ms</text>
 <text x="985" y="299" text-anchor="end">Next key</text>
 <text x="759" y="81" text-anchor="middle" fill="{PINK}">Full turn</text>
 <text x="759" y="241" text-anchor="middle" fill="{SEA}">Swivel</text>
</g>
{"".join(lines)}
</svg>
"""
