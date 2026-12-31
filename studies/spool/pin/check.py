"""Recreate the six rows by projection and a ray through a raised plane."""

from math import cos, hypot, radians, sin
from pathlib import Path
import shutil
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
S = sin(radians(38))
C = cos(radians(38))
EYE_Y = 8 + 300 * S
EYE_Z = 300 * C
F = 300 * min(960/166, 600/112)


def project(x, z, lift, flat=False):
    if flat:
        return (6*x, 6*z)
    rise = lift + 26 - 8
    depth = 300 - S*rise - C*z
    return (F*x/depth, F*(S*z-C*rise)/depth)


def move(x, z, lift, du, dv, flat=False):
    """Follow the ray joining the camera to the displaced pixel."""
    if flat:
        return (x + du/6, z + dv/6)
    u, v = project(x, z, 0)
    ray_x = (u + du)/F
    ray_y = -S - C*(v+dv)/F
    ray_z = -C + S*(v+dv)/F
    t = (26 + lift - EYE_Y)/ray_y
    return t*ray_x, EYE_Z + t*ray_z


def row(flat, du, dv, rise, spin):
    u, v = project(-42, 6, 0, flat)
    step = 6 if flat else F/300
    dx, dz = (6, 0) if spin else (0, 6)

    def gap(point):
        x, z = point
        a, b = project(x+dx, z+dz, rise, flat)
        return hypot(a-u-du, b-v-dv)

    delta = (-42+du/step, dv/(step if flat else step*S))
    axis = move(-42, 0, rise, du, dv, flat)
    x, z = move(-42, 6, rise, du, dv, flat)
    grip = x-dx, z-dz
    assert abs(grip[0]) <= 57 and abs(grip[1]) <= 26
    assert gap(grip) < 1e-9
    cells = ["Overhead" if flat else "Oblique", "(+200, −20)" if du else "(0, 0)",
             f"{rise} mm", "90°" if spin else "0°", *(f"{gap(p):.2f}" for p in (delta, axis, grip))]
    return "| " + " | ".join(cells) + " |"


def main():
    assert __debug__
    article = (HERE / "README.md").read_text(encoding="utf8")
    cases = [
        (True, 200, -20, 0, 0), (True, 0, 0, 12, 1),
        (False, 200, -20, 0, 0), (False, 0, 0, 12, 0),
        (False, 0, 0, 12, 1), (False, 200, -20, 12, 1),
    ]
    for args in cases:
        assert row(*args) in article, row(*args)
    for lift in (12, 20):
        x, z = move(-42, 6, lift, 0, 0)
        assert f"(−{6-x:.2f}, {z:.2f})" in article
    bind = (26-6)*(EYE_Y-26)/(EYE_Z-6)
    assert f"{bind:.2f} mm" in article
    u, v = project(-42, 6, 0)
    a, b = project(x, 26, 20)
    assert f"{hypot(u-a,v-b):.2f} px" in article
    helper = ROOT / "skills/realism-lab/scripts/pin.mjs"
    assert helper.read_text(encoding="utf8") == (HERE / "pin.mjs").read_text(encoding="utf8")
    print("Six projection rows, two endpoints and contact limit verified.")
    if node := shutil.which("node"):
        for cmd in ("check.mjs", "picture.mjs"):
            subprocess.run([node, cmd], check=True, cwd=HERE)


if __name__ == "__main__":
    main()
