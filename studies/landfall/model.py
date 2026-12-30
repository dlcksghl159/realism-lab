"""Synthetic heading and source selection. Seconds never stand in for updates."""
from dataclasses import dataclass, replace
from math import cos, hypot, radians, sin

RATE = 60
N = 24
A, B = (-2.4, -.8), (.2, .5)
FRACTIONS = (.25, 0., .5, 1.)
TURNING = {"turn", "refuse", "wrap"}
RUNS = {
    "jump": ("hold", "bare", "bareCut", "query", "offset", "release", "blend",
             "carry", "clear", "guard", "guess"),
    "turn": ("hold", "guard", "guess", "bareCut"),
    "refuse": ("hold", "guard", "guess"),
    "wrap": ("hold", "guard", "guess", "long"),
    "aim": ("guard", "sync"),
}
RESERVE = {"loaded": ("carry", "clear", "guard")}


def signed(a):
    return (a + 180) % 360 - 180


def angle(a, b):
    return abs(signed(a-b))


def choose(delta, wing):
    """Nearest authored entry. The direction is a point on the unit circle."""
    q = radians(delta)
    options = []
    for arc in (-120, 0, 120):
        u = radians(arc)
        for w in (12, 54):
            dist = (cos(q)-cos(u))**2 + (sin(q)-sin(u))**2 + radians(wing-w)**2
            options.append((dist, arc, w))
    _, turn, wing = min(options)
    return turn, wing


@dataclass(frozen=True)
class Pose:
    pos: tuple
    actor: float
    offset: float = 0.
    turn: int = 0
    wing: int = 12
    phase: int = 0

    @property
    def root(self):
        return signed(self.actor + self.offset)

    @property
    def lead(self):
        u = self.phase / N
        return self.turn / 120 * 16 * 16 * (u * (1-u))**2

    @property
    def chest(self):
        return signed(self.root + self.lead)


@dataclass(frozen=True)
class View:
    pos: tuple
    body: float
    wing: float


def pivot(pos, actor, initial_offset, turn, wing, n):
    step = min(n, N)
    u = step / N
    decay = 1 - u*u*(3 - 2*u)
    return Pose(pos, actor, initial_offset * decay, turn, wing, step)


def start(scene):
    if scene == "loaded":
        return pivot(A, 170, -120, 120, 54, 8)
    return Pose(A, 170 if scene == "wrap" else -60)


def target(scene):
    return (A if scene in TURNING else B, -170 if scene in ("wrap", "loaded") else 60)


def simulate(scene, mode, n):
    """Return the body before presentation and whether to replace presentation history."""
    before = start(scene)
    pos, goal = target(scene)
    jump = scene not in TURNING
    if n < 0:
        return before, True

    # A command can be refused in the middle of an ordinary pivot.
    # For the refusal, isolate the request from the angle trigger.
    blind = mode == "guess" and (n >= 8 if scene == "refuse" else abs(goal-before.actor) > 90)

    if mode in ("bare", "bareCut"):
        return Pose(pos, goal, wing=before.wing), n == 0 and mode == "bareCut"
    if jump and mode == "carry":
        # Act on the entire old hierarchy by new_actor * inverse(old_actor).
        # Carry the running clip with it, including any unfinished motion.
        if before.turn:
            value = pivot(pos, goal, -before.turn, before.turn, before.wing, before.phase+n)
        else:
            value = replace(before, pos=pos, actor=goal)
        return value, n == 0

    rebase = blind or jump and mode in ("offset", "release", "blend", "clear", "guard", "sync")
    delta = 0 if rebase else signed(goal-before.actor)
    turn, wing = choose(delta, 12 if jump and mode == "clear" else before.wing)
    old = before.root - goal
    initial = old if mode == "long" else signed(old)
    if blind or jump and mode in ("query", "blend", "clear", "guard", "sync"):
        initial = 0
    value = pivot(pos, goal, initial, turn, wing, n)
    if jump and mode == "release":
        value = replace(value, offset=initial * 2**(-(n+1)/6))
    if scene == "aim" and n >= 1 and mode != "sync":
        value = replace(value, actor=before.actor)
    cut = (jump and mode not in ("hold", "blend")) or blind
    return value, cut and n == (8 if scene == "refuse" else 0)


def display(scene, mode, n, f):
    current, cut = simulate(scene, mode, n)
    prev = current if cut else simulate(scene, mode, n-1)[0]
    pos = tuple(a*(1-f)+b*f for a, b in zip(prev.pos, current.pos))
    yaw = signed(prev.chest + f*signed(current.chest-prev.chest))
    wing = prev.wing + f*(current.wing-prev.wing)
    return current, View(pos, yaw, wing)


def traces(scene, mode, f):
    goal, facing = target(scene)
    prev = start(scene)
    prior = prev.chest
    for t in range(N+1):
        pose, view = display(scene, mode, t, f)
        err = angle(view.body, facing)
        miss = hypot(*(p-g for p, g in zip(view.pos, goal)))
        diff = angle(view.body, display(scene, "hold", t, f)[1].body) if scene in TURNING else None
        step = angle(view.body, prior)
        prior = view.body
        yield (pose, view, err, miss, diff, step, abs(view.wing - prev.wing))


def fmt(x):
    if x is None:
        return "-"
    if isinstance(x, float):
        return f"{x:.6f}" if abs(x) >= 5e-7 else "0.000000"
    return str(x)


def tsv(rows):
    return "".join("\t".join(map(fmt, row)) + "\n" for row in rows)


def tables(runs):
    out = [["scene", "mode", "fraction", "initial_deg", "initial_m", "peak_deg", "peak_m",
            "first_ok", "hold_from", "relapse", "largest_step_deg", "max_turn_diff_deg", "max_wing_diff_deg"]]
    path = [["scene", "mode", "tick", "actor", "offset", "root", "clip", "phase", "lead",
             "breast", "x", "z", "drawn", "wing", "error_deg", "miss_m"]]
    for scene, modes in runs.items():
        for mode in modes:
            for f in FRACTIONS:
                rows = list(traces(scene, mode, f))
                errors, misses, diffs, steps, wings = list(zip(*rows))[2:]
                good = [e <= 1+1e-9 and m <= .01+1e-9 for e, m in zip(errors, misses)]
                first = next((i for i, ok in enumerate(good) if ok), None)
                held = next((i for i in range(len(good)) if all(good[i:])), None)
                out.append([scene, mode, f, errors[0], misses[0], max(errors), max(misses), first,
                            held, int(first is not None and first != held), max(steps),
                            max(diffs) if scene in TURNING else None, max(wings)])
                if f != .25:
                    continue
                for t, (pose, view, e, m, *_rest) in enumerate(rows):
                    path.append([scene, mode, t, pose.actor, pose.offset, pose.root, pose.turn, pose.phase,
                                 pose.lead, pose.chest, *view.pos, view.body, view.wing, e, m])
    return tsv(out), tsv(path)
