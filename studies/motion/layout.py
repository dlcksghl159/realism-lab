"""The recorded study grid, shared by capture analysis and offline replay."""

from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CACHE = ROOT / ".local" / "motion"
SOURCES = CACHE / "captures"
RUN = CACHE / "run"
SNAPSHOT = HERE / "snapshot"
CASES = ("still", "pan", "spin", "both")
STEPS = (4, 0, 8, 2, 6, 1, 7, 3, 5)
STARTS = (0, 3, 6)
REGIONS = ("frame", "transition", "guard")
H, W = 360, 640
WARM = 9
FRAMES = 72
BETA = 7.0 / 8.0
RATE = 30
VARIANTS = (("", None, False), ("_z", 0.005, False), ("_rgb", None, True), ("_both", 0.005, True))
SENSITIVITY = (
    ("_tight_z", 0.002, False),
    ("_loose_z", 0.02, False),
    ("_tight_both", 0.002, True),
    ("_loose_both", 0.02, True),
)
TILES = (
    "reference",
    "current",
    "fixed",
    "camera",
    "object",
    "object_z",
    "object_rgb",
    "camera_both",
    "object_both",
)


FOLLOWUP = ("weight", "joint", "joint_half", "joint_double")
PANELS = tuple("joint" if tile == "object_rgb" else tile for tile in TILES)


def phases(frame, start):
    return divmod(STEPS[(frame + start) % 9], 3)


def variants(case):
    return VARIANTS + (SENSITIVITY if case == "both" else ())


def methods(case):
    return ("current", "fixed") + tuple(
        k + m[0] for k in ("camera", "object") for m in variants(case)
    )
