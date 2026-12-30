# SPDX-License-Identifier: MIT
"""Replay synthetic HUD events. Run from the project root with Python 3.9+."""

from dataclasses import dataclass
from math import hypot, isclose
from pathlib import Path
from xml.etree import ElementTree as ET


HERE = Path(__file__).resolve().parent
MOVE = (32, 176, 288, 336)
LOOK = (352, 176, 608, 336)
SKILL = (256, 208, 320, 272)
CUTOUT = (32, 224, 64, 288)
LABEL = (160, 176, 256, 224)
ART = (128, 256)
ZERO = (0.0, 0.0)
HOLD = 0.2


def inside(point, box):
    x, y = point
    left, top, right, bottom = box
    return left <= x < right and top <= y < bottom


def target(p, surface):
    # This deliberately over-eager listener runs ahead of the normal UI.
    if surface == "wide" and inside(p, (32, 176, 320, 336)):
        return "move"
    if inside(p, CUTOUT):
        return None
    if inside(p, SKILL):
        return "skill"
    if surface == "blocked" and inside(p, LABEL):
        return None
    if inside(p, MOVE):
        if surface == "picture" and hypot(p[0] - ART[0], p[1] - ART[1]) > 40:
            return None
        return "move"
    if inside(p, LOOK):
        return "look"
    return None


def stick(dx, dy):
    distance = hypot(dx, dy)
    if distance <= 4:
        return ZERO
    gain = min(1, (distance - 4) / 40) / distance
    return dx * gain, dy * gain


def bind(x, mode):
    if mode == "signed":
        return x
    positive, negative = max(0, x), max(0, -x)
    if mode == "positive":
        return positive
    if mode == "split":
        return positive - negative
    raise ValueError(mode)


@dataclass
class Contact:
    owner: int
    base: tuple
    raw: tuple = ZERO
    admitted: bool = True
    axis: tuple = ZERO


class HUD:
    """A floating 2D stick, one press action and a 3D camera yaw stick."""

    def __init__(self, surface="zone", mapping="signed", retest=False,
                 inverted=False, fixed=False, release_all=False, single=False):
        self.surface = surface
        self.mapping = mapping
        self.retest = retest
        self.inverted = inverted
        self.fixed = fixed
        self.release_all = release_all
        self.single = single
        self.active = {}
        self.fires = 0

    def down_or_drag(self, phase, pid, client):
        x, y = client
        p = client if self.surface == "pixels" else ((x - 96) / 1.5, (y - 48) / 1.5)
        role = next((r for r, c in self.active.items() if c.owner == pid), None)
        if phase == "down":
            if role or (self.single and self.active):
                return
            role = target(p, self.surface)
            if not role or role in self.active:
                return
            base = ART if self.fixed and role == "move" else p
            self.active[role] = Contact(pid, base)
            if role == "skill":
                self.fires += 1
        elif phase != "drag":
            raise ValueError(phase)
        if not role or role == "skill":
            return
        c = self.active[role]
        c.raw = (p[0] - c.base[0], p[1] - c.base[1])
        c.admitted = not self.retest or target(p, self.surface) == role
        c.axis = stick(*c.raw) if c.admitted else ZERO

    def end(self, pid, phase="up"):
        if phase not in ("up", "cancel"):
            raise ValueError(phase)
        if self.release_all:
            self.active.clear()
        else:
            self.active = {r: c for r, c in self.active.items() if c.owner != pid}

    def walk(self):
        return self.active["move"].axis if "move" in self.active else ZERO

    def turn(self):
        x = self.active["look"].axis[0] if "look" in self.active else 0
        return bind(x, self.mapping) * (-120 if self.inverted else 120)


def touch(hud, phase, pid, x, y):
    # Test stimuli are authored in game pixels and sent as editor pixels.
    hud.down_or_drag(phase, pid, (96 + 1.5 * x, 48 + 1.5 * y))


def require(condition, reason):
    if not condition:
        raise AssertionError(reason)


def close(pair, expected):
    return all(isclose(a, b, abs_tol=1e-10) for a, b in zip(pair, expected))


def starts(surface):
    hud = HUD(surface=surface)
    good = extra = steals = 0
    for y in range(8, 360, 16):
        for x in range(8, 640, 16):
            # Independent tile mask for the intended shape, including both holes.
            col, row = x // 16, y // 16
            skill = 16 <= col < 20 and 13 <= row < 17
            cut = 2 <= col < 4 and 14 <= row < 18
            eligible = 2 <= col < 18 and 11 <= row < 21 and not (cut or skill)
            touch(hud, "down", 17, x, y)
            if "move" in hud.active:
                good += eligible
                extra += not eligible
                steals += skill
                require(hud.active["move"].base == (x, y) and hud.walk() == ZERO,
                        f"Jump at {(x, y)} for {surface}")
            elif surface == "zone":
                require(not eligible and ("skill" in hud.active) == skill,
                        f"Wrong target at {(x, y)}")
            hud.end(17)
    return good, extra, steals


def pulse(hud, x, dx):
    touch(hud, "down", 3, x, 256)
    c = hud.active["look"]
    require(c.base == (x, 256) and hud.turn() == 0, "Wrong camera origin")
    touch(hud, "drag", 3, x + dx, 256)
    require(c.raw == (dx, 0), "Wrong raw camera delta")
    degrees = hud.turn() * HOLD
    hud.end(3)
    require(hud.turn() == 0 and not hud.active, "Camera kept turning")
    return degrees, c.admitted, c.axis[0]


def camera(**options):
    hud = HUD(**options)
    correct = 0
    probes = []
    for x in range(352, 608):
        pair = []
        for direction in (-1, 1):
            yaw, accepted, before = pulse(hud, x, direction * 24)
            allowed = not hud.retest or 352 <= x + direction * 24 < 608
            require(accepted == allowed and before == (direction / 2 if allowed else 0),
                    f"Wrong pre-binding signal at {x} for {options}")
            expected = direction * (-12 if hud.inverted else 12)
            correct += yaw == expected
            pair.append(yaw)
        if x in (368, 480, 592):
            probes.append(tuple(pair))
    return correct, probes


def check_controls():
    # Two blank starts distinguish an interception from a graphic-only target.
    for surface, expected in (("picture", (True, False, False)),
                              ("blocked", (True, True, False)),
                              ("zone", (True, True, True))):
        hud = HUD(surface=surface)
        for p, accepted in zip((ART, (200, 312), (248, 184)), expected):
            touch(hud, "down", 6, *p)
            require(("move" in hud.active) == accepted, f"{surface} at {p}")
            hud.end(6)
    fixed = HUD(fixed=True)
    touch(fixed, "down", 6, 200, 312)
    require(fixed.active["move"].base == ART and isclose(hypot(*fixed.walk()), 1),
            "Off-center fixed base should immediately saturate")

    for dx, expected in ((0, 0), (4, 0), (5, .025), (24, .5), (44, 1), (100, 1)):
        require(close(stick(dx, 0), (expected, 0)), f"Gain at {dx}")
    require(close(stick(30, -40), (.6, -.8)), "Radial clamp")
    for i in range(-100, 101):
        require(bind(i / 100, "split") == i / 100, "Split analog magnitude")

    for surface, expected in (("zone", (10, 0)), ("pixels", (0, 10))):
        hud = HUD(surface=surface)
        hits = [0, 0]
        for _ in range(10):
            for k, p in enumerate(((288, 240), (128, 128))):
                prior = hud.fires
                touch(hud, "down", 4, *p)
                hud.end(4)
                hits[k] += hud.fires - prior
        require(tuple(hits) == expected, f"Editor offsets for {surface}")

    # Half-open edges, including the two sides of an overlapping button.
    for x, y, role in ((31, 176, None), (32, 176, "move"), (63, 224, None),
                       (64, 224, "move"), (255, 240, "move"), (256, 240, "skill"),
                       (319, 240, "skill"), (320, 240, None), (288, 272, None),
                       (287, 272, "move"), (88, 336, None), (608, 256, None)):
        require(target((x, y), "zone") == role, f"Boundary at {(x, y)}")

    # A blank start remains the origin even under the label and over a cutout.
    hud = HUD()
    touch(hud, "down", 5, 248, 184)
    touch(hud, "drag", 5, 272, 184)
    require(hud.active["move"].base == (248, 184) and hud.walk() == (.5, 0),
            "Blank press shifted on first drag")
    hud.end(5)
    touch(hud, "down", 5, 72, 240)
    touch(hud, "drag", 5, 48, 240)
    require(hud.walk() == (-.5, 0), "Cutout swallowed an existing drag")
    hud.end(5)
    touch(hud, "down", 5, 48, 240)
    touch(hud, "drag", 5, 80, 240)
    require(not hud.active, "Captured a stray drag")
    hud.end(5)
    touch(hud, "down", 1, 240, 240)
    touch(hud, "down", 2, 200, 240)
    touch(hud, "drag", 2, 304, 240)
    hud.end(2)
    require(hud.active["move"].owner == 1 and not hud.fires, "Stolen contact")
    touch(hud, "down", 2, 480, 256)
    touch(hud, "drag", 1, 264, 240)
    touch(hud, "drag", 2, 456, 256)
    require(hud.walk() == (.5, 0) and hud.turn() == -60 and not hud.fires,
            "Independent simultaneous movement and aim")
    touch(hud, "drag", 2, 504, 256)
    require(hud.turn() == 60, "Held camera reversal")
    hud.end(1, "cancel")
    require(hud.walk() == ZERO and hud.turn() == 60, "Cancel owner only")
    hud.end(2, "cancel")
    touch(hud, "drag", 2, 496, 256)
    require(not hud.active and hud.turn() == 0, "Stale drag after cancellation")


def crossed(**options):
    hud = HUD(**options)
    touch(hud, "down", 17, 240, 240)
    touch(hud, "drag", 17, 264, 240)
    first = hud.walk()[0]
    require(not hud.fires, "Dragging over the button fired it")
    for _ in range(2):
        before = hud.walk()
        touch(hud, "down", 9, 304, 240)
        require(hud.walk() == before, "A tap interrupted movement on press")
        hud.end(9)
        if not hud.release_all:
            require(hud.walk() == before, "A tap interrupted movement on release")
    held = hud.walk()[0]
    touch(hud, "drag", 17, 216, 240)
    reverse = hud.walk()[0]
    hud.end(17)
    require(hud.walk() == ZERO and not hud.active, "Movement kept running")
    return first, hud.fires, held, reverse


def verify_diagram():
    root = ET.parse(HERE / "controls.svg").getroot()
    nodes = {e.get("id"): e for e in root.iter() if e.get("id")}
    require(root.get("role") == "img" and root.get("aria-labelledby") == "title description",
            "Diagram needs a title and description")
    require(all(nodes[k].text for k in ("title", "description")), "Missing SVG label")
    for name, box in (("move", MOVE), ("look", LOOK), ("skill", SKILL),
                      ("cutout", CUTOUT), ("label", LABEL)):
        x, y, w, h = [int(nodes[name].get(key)) for key in ("x", "y", "width", "height")]
        require((x, y, x + w, y + h) == box, f"SVG geometry for {name}")
    require(tuple(int(nodes["art"].get(k)) for k in ("cx", "cy", "r")) == (*ART, 40),
            "SVG picture")
    dots = {(int(e.get("cx")), int(e.get("cy"))) for e in root.findall(".//{*}circle")}
    require(dots == {ART, (200, 312), (248, 184), (240, 240), (304, 240),
                     (368, 256), (480, 256), (592, 256)}, "SVG touch positions")
    readings = [e.text.replace("−", "-") for e in root.findall(".//{*}text") if "°" in e.text]
    pairs = camera(retest=True)[1]
    require(readings == [f"{a:g}° / {b:g}°" for a, b in pairs], "SVG yaw readings")


def main():
    check_controls()
    verify_diagram()
    readme = (HERE / "README.md").read_text(encoding="utf-8")

    def publish(row):
        line = "| " + " | ".join(map(str, row)) + " |"
        require(line in readme.splitlines(), f"Check table row {line}")
        print(line)

    for label, surface, expected in (
            ("Picture only", "picture", (16, 0, 0)),
            ("Label blocks", "blocked", (126, 0, 0)),
            ("Wide listener first", "wide", (144, 36, 16)),
            ("Zone with exclusions", "zone", (144, 0, 0))):
        result = starts(surface)
        require(result == expected, f"{label} got {result}")
        publish((label, *result))

    for label, options, expected in (
            ("One signed axis", {}, 512),
            ("Two halves", {"mapping": "split"}, 512),
            ("Positive half only", {"mapping": "positive"}, 256),
            ("Retest each drag", {"retest": True}, 464),
            ("Both faults", {"retest": True, "mapping": "positive"}, 232),
            ("Inverted by choice", {"inverted": True}, 512)):
        correct, pairs = camera(**options)
        require(correct == expected, f"{label} got {correct}")
        publish((label, *(f"{a:g} / {b:g}" for a, b in pairs), correct))

    for label, options, expected in (
            ("Capture by ID", {}, (.5, 2, .5, -.5)),
            ("Retest each drag", {"retest": True}, (0, 2, 0, -.5)),
            ("Clear on any lift", {"release_all": True}, (.5, 2, 0, 0)),
            ("One contact total", {"single": True}, (.5, 0, .5, -.5))):
        result = crossed(**options)
        require(result == expected, f"{label} got {result}")
        publish((label, *(f"{v:g}" for v in result)))
    print("PASS  Touch starts, mapping signs, crossed contacts and editor coordinates")


if __name__ == "__main__":
    main()
