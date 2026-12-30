"""Reserved challenges, run after angles.tsv and seats.tsv."""

from math import cos, radians, sin, tan

from handoff import ZERO, Router
from run import NORTH, DIAGONAL, POLICIES, camera, distance, tsv

RIM = (NORTH, DIAGONAL, (5, 0), (3, -4), (0, -5), (-3, -4), (-5, 0), (-3, 4))
NAMES = ("N", "NE", "E", "SE", "S", "SW", "W", "NW")


def circle(start=0, direction=1):
    return [RIM[(start + i * direction) % 8] for i in range(8) for _ in range(5)]


def project_marker(path, vertical_fov, height=720):
    """Follow-up. A fixed point on the original forward ray, in pixels from center."""
    focal = 0.5 * height / tan(radians(vertical_fov / 2))
    offsets = []
    for x, y in path:
        yaw, pitch = radians(x / 5), radians(y / 5)
        # Dot (0,0,1) with camera right, up and forward after yaw and local pitch.
        right = -sin(yaw)
        up = -cos(yaw) * sin(pitch)
        forward = cos(yaw) * cos(pitch)
        if forward <= 0:
            raise ValueError("Marker is behind the camera")
        offsets.append((focal * right / forward, focal * up / forward))
    return offsets


def rim_table():
    rows = [
        ["start", "order", "carry_peak", "center_peak", "split_peak", "split_yaw", "split_pitch"]
    ]
    for start, name in enumerate(NAMES):
        for sign in (1, -1):
            samples = circle(start, sign)
            paths = [camera(samples, policy) for policy in POLICIES]
            peaks = [max(map(distance, path)) / 5 for path in paths]
            x, y = paths[-1][-1]
            rows.append([name, "CW" if sign == 1 else "CCW", *peaks, x / 5, y / 5])
    return tsv(rows)


def enter_break(kind):
    """A pending Use command was collected just before an interruption."""
    router = Router()
    old = router.assign(0, 2)
    router.deliver(router.sample(old, ZERO, False))
    old = router.change_role(old, "carry")
    router.deliver(router.sample(old, NORTH, False))
    queued = router.sample(old, NORTH, True)

    if kind == "pause":
        router.suspend()
        new = router.assign(0, 2)  # Host confirms the assignment at resume.
    elif kind == "reconnect":
        router.retire(old)
        new = router.assign(0, 2)  # Fresh connection and explicit seat choice.
    elif kind == "reassign":
        new = router.assign(0, 1)  # Live device, different player.
    else:
        raise ValueError(kind)
    return router, old, new, queued


def restart(kind, assumed_release=False):
    """Compare a missing first report to a fabricated centered and released report."""
    router, _, new, _ = enter_break(kind)
    unavailable = (ZERO, False) if assumed_release else (None, None)
    inputs = (unavailable, (NORTH, True), (ZERO, False), (NORTH, True))
    return [router.deliver(router.sample(new, *row)) for row in inputs]


def explicit_choice():
    """The resume panel consumes a fresh press. Only the new role sees the next stick sample."""
    router, _, new, _ = enter_break("pause")
    panel = [router.deliver(router.sample(new, NORTH, down)) for down in (True, False, True)]
    if panel[-1][2]:
        new = router.change_role(new, "carry")
    gameplay = router.deliver(router.sample(new, NORTH, True))
    return panel, gameplay
