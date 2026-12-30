"""Print the camera, timing and continuous visibility tables."""

from math import asinh, degrees, dist, hypot

from swap import (
    CURSOR, ROUTES, SELECTED, STUD, aim, crossing, height_factor,
    hidden_time, lens, pick, replay,
)

TRIALS = {
    "open": ("angles", "pin", "replace"),
    "straight": ("angles", "pin", "replace"),
    "lift": ("pin", "replace"),
    "left": ("pin",),
    "tall": ("pin", "replace"),
    "turn": ("pin", "world"),
}
KEYS = {
    "routes": ("route rule samples covered bar_hits stud_hits peak_px end_px end_hit "
               "end_owner local_mm path_m pitch_span_deg"),
    "thin": "hz phase_quarters rule samples covered bar_hits stud_hits end_owner end_px",
    "crossing": "route enter_ms exit_ms min_y_mm top_mm margin_mm lift_boundary_mm hidden_ms",
    "trace": ("ms covered angles_px angles_hit pin_px pin_hit replace_px replace_hit "
              "lift_eye_y_m lift_hit"),
    "grid": "hz sample_x rule reads stud_hits first_empty_ms draw_px read_mm anchor_mm",
}


def path_length(lift):
    speed, vertical = hypot(0.6, 1.2), 4*lift
    if vertical == 0:
        return speed
    return (hypot(speed, vertical) + speed*speed/vertical*asinh(vertical/speed))/2


def scores(frames):
    n = len(frames)
    covered = sum(f.covered for f in frames)
    bar = sum(f.hit.name == "bar" for f in frames)
    stud = sum(f.hit.part() == "stud" for f in frames)
    return n, covered, bar, stud


def routes(records):
    for label, rules in TRIALS.items():
        for rule in rules:
            frames = records[label, rule]
            pitch = [f.view.pitch for f in frames]
            end = frames[-1]
            error = dist(STUD, end.hit.local)*1000 if end.hit.name == "dial" else "-"
            yield (label, rule, *scores(frames), max(f.error for f in frames), end.error,
                   end.hit.part(), end.stored.name, error, path_length(ROUTES[label].lift),
                   degrees(max(pitch) - min(pitch)))


def thin():
    for hz in (30, 60, 120):
        for phase in range(4):
            for rule in ("pin", "replace"):
                seq = list(replay(ROUTES["thin"], rule, hz, phase))
                yield hz, phase, rule, *scores(seq), seq[-1].stored.name, seq[-1].error


def crossings():
    for name in ("straight", "lift", "tall", "thin"):
        route = ROUTES[name]
        a, b = crossing(route.bar)
        y = min(height_factor(a), height_factor(b))
        low = y*route.lift
        top = route.bar.top
        yield (name, 1000*a, 1000*b, 1000*low, 1000*top, 1000*(low-top),
               1000*top/y, 1000*hidden_time(route))


def trace(records):
    for a, b, c, d in zip(records["straight", "angles"], records["straight", "pin"],
                          records["straight", "replace"], records["lift", "pin"]):
        yield (1000*a.t, int(a.covered), a.error, a.hit.part(), b.error, b.hit.part(),
               c.error, c.hit.part(), d.view.eye[1], d.hit.part())


def grid():
    for hz in (30, 60, 120):
        for x in (599.5, 600.5):
            query = x, CURSOR[1]
            for rule in ("pin", "replace", "matched"):
                stored = SELECTED
                n = 0
                empty = "-"
                for j in range(1, hz+1):
                    t = j/hz
                    cursor = query if rule == "matched" else CURSOR
                    view = aim(ROUTES["open"].eye(t), stored.position(0), lens(t), cursor)
                    error = dist(view.project(SELECTED.position(0)), CURSOR)
                    hit = pick(view, None, 0, query)
                    n += int(hit.part() == "stud")
                    if hit.name == "empty":
                        empty = 1000*t
                        break
                    if rule != "pin":
                        stored = hit
                read = 1000*dist(hit.local, STUD) if hit.name == "dial" else "-"
                yield hz, x, rule, j, n, empty, error, read, 1000*dist(stored.local, STUD)


def measurements():
    records = {(label, rule): list(replay(ROUTES[label], rule))
               for label, rules in TRIALS.items() for rule in rules}
    return {
        "routes": list(routes(records)),
        "thin": list(thin()),
        "crossing": list(crossings()),
        "trace": list(trace(records)),
        "grid": list(grid()),
    }, records


def tsv(name, rows):
    data = [KEYS[name].replace(" ", "\t")]
    for row in rows:
        data.append("\t".join(f"{v:.6f}" if isinstance(v, float) else str(v) for v in row))
    return "\n".join(data) + "\n"


if __name__ == "__main__":
    for k, values in measurements()[0].items():
        print(tsv(k, values))
