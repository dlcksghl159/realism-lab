"""Small kinematic model for the coffee shot. Millimetres and seconds throughout."""

from math import exp, pi, sin, cos, sqrt, tau

GRAVITY = 9810.0
SPEED = 137.0
RATE = 1620.0
RADIUS = 41.14 * 0.72
WALL_SLOPE = 0.76 / 9.94
FALL = 142.9 - (51.71 + 0.72 * 54.22)
SURFACE = 54.22
PULSE = ((0.084, 6.45), (0.038, 13.82), (0.028, 23.3))


def flux(t):
    """Volume crossing the nozzle at emission time t."""
    return RATE * (1 + sum(a * sin(tau * f * t) for a, f in PULSE))


def arrived(t):
    """Volume at the end of the steady full-length jet since t=0."""
    travel = flight(FALL)
    return RATE * (
        t
        + sum(
            a * (cos(tau * f * travel) - cos(tau * f * (t - travel))) / (tau * f) for a, f in PULSE
        )
    )


def flight(z):
    return 2 * z / (sqrt(SPEED**2 + 2 * GRAVITY * z) + SPEED)


def volume(h):
    """Integral of pi r² dh in a truncated cone."""
    return pi * h * (RADIUS**2 + RADIUS * h * WALL_SLOPE + (h * WALL_SLOPE) ** 2 / 3)


def rise(t):
    # Hold the transit time fixed to the nominal fall. The moving surface changes
    # the flight by only a few milliseconds over a shot. Ignore entrained air.
    target = arrived(t)
    h = target / (pi * RADIUS**2)
    for _ in range(4):
        h -= (volume(h) - target) / (pi * (RADIUS + h * WALL_SLOPE) ** 2)
    return h


def stream(z, t):
    """Particle released at time t - flight. Ignore drag and surface tension."""
    age = flight(z)
    time = t - age
    speed = SPEED + GRAVITY * age
    area = flux(time) / speed
    x = age * (5.82 * sin(8.14 * time) + 3.17 * cos(27.3 * time) + 1.92 * sin(66.21 * time))
    y = age * (3.4 * cos(4.46 * time) + 2.81 * sin(18.98 * time) + 1.44 * cos(55.41 * time))
    return x, y, sqrt(area / pi)


def surface(r, t, *, sin=sin, exp=exp):
    """Art-directed meniscus response about the impact point, outside the volume model."""
    crater = -1.31 * exp(-0.32 * r * r) + 0.33 * exp(-0.26 * (r - 2.87) ** 2)
    rings = 0.218 * sin(1.71 * r - 39.2 * t + 0.37 * sin(5.0 * t)) + 0.082 * sin(2.4 * r - 53.0 * t)
    return crater + rings * exp(-0.137 * r) * (1.0 - exp(-r))
