"""Original constructed clocks and events. Run to print the sample CSV."""

from fractions import Fraction as F

# Recorder ms inbound, game ms waiting, recorder ms to light and sound.
BASE = (16, 6, 24, 32)
CASES = {
    "steady": (0, 0, 0, 0),
    "input": (8, 0, 0, 0),
    "game": (0, 8, 0, 0),
    "light": (0, 0, 8, 0),
    "sound": (0, 0, 0, 8),
    "pair": (8, 0, -8, 0),
}
HEADER = "series,step,mode,segment,route,event,contact,receipt,cue,light,sound,link_game,link_rec"


def events(fault, quarter=1, ppm=-200, *, bend=False, late=False, watch=False):
    """Generate exact event times. Only the middle row gets the indicated fault."""
    rate = 1 + F(ppm, 1_000_000)
    middle = 1_000 + quarter * 60_000

    def recorder(t):
        value = rate * t + 500
        if bend:
            distance = max(middle - t, t - (middle + 6), 0)
            value += 8 * max(0, 1 - F(distance, 10_000))
        return value

    rows = []
    for t in (1_000, middle, 241_000):
        inbound, wait, light, sound = (
            base + (delta if t == middle else 0) for base, delta in zip(BASE, fault)
        )
        link = t + (20_000 if late else 0)
        cue = t + wait
        if watch:
            # Known target time. The second route gets 8 recorder ms of extra sound lead.
            picture = recorder(cue - F(24, rate)) + light
            attack = recorder(cue - F(32 + (8 if t == middle else 0), rate)) + sound
            rows.append((None, None, cue, picture, attack, link, recorder(link)))
        else:
            rows.append(
                (
                    recorder(t) - inbound,
                    t,
                    cue,
                    recorder(cue) + light,
                    recorder(cue) + sound,
                    link,
                    recorder(link),
                )
            )
    return rows


def number(value):
    """All fixture times have finite decimal representations."""
    ticks = F(value) * 1_000_000
    if ticks.denominator != 1:
        raise ValueError("Time would need rounding")
    units, part = divmod(abs(ticks.numerator), 1_000_000)
    sign = "-" if value < 0 else ""
    return f"{sign}{units}.{part:06}".rstrip("0").rstrip(".")


def encode(rows, name="run", *, uncertain=False, radius=1, sham=False):
    lines = []
    g, r = (F(1, 4), F(1, 2)) if uncertain else (0, 0)
    for index, (step, row) in enumerate(zip(("before", "middle", "after"), rows)):
        route = "B" if index == 1 and not sham else "A"
        mode = "watch" if row[1] is None else "tap"
        fields = [name, step, mode, "one", route, f"{name}-{index}"]
        for value, width in zip(row, (r, g, g, r, r, radius, 0)):
            fields.append(
                "-" if value is None else number(value) + ("~" + number(width) if width else "")
            )
        lines.append(",".join(fields))
    return "\n".join(lines)


def sample():
    delayed = events(CASES["sound"])
    excursion = events(CASES["steady"], bend=True)
    return (
        "\n".join(
            (
                HEADER,
                encode(delayed, "sound"),
                encode(events(CASES["pair"]), "pair"),
                encode(events(CASES["sound"], watch=True), "watch"),
                encode(delayed, "bounded", uncertain=True),
                encode(excursion, "bend"),
                encode(excursion, "wide", radius=5),
                encode(delayed, "workload", sham=True),
            )
        )
        + "\n"
    )


if __name__ == "__main__":
    print(sample(), end="")
