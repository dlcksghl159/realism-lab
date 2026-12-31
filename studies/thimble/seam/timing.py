"""Timing for a fixed shot. One tick is one drawing at 24 frames per second."""
from math import pi, sin, cos

DROP = 8.5
COUNT = 168
BRANCH = 80
RETURN = 140

# Neutral plates. The letters do not appear in the performance.
TAKES = {
    "A": ("toward", "test"),
    "B": ("door", "hide"),
    "C": ("door", "test"),
    "D": ("toward", "hide"),
    "E": ("working", "working"),
}


def ease(x):
    t = min(1., max(0., x))
    return t*t*(3-2*t)


def slide(t, a, b):
    return ease((t-a) / (b-a))


def at(t, *keys):
    if t <= keys[0][0]:
        return keys[0][1:]
    for (a, *start), (b, *end) in zip(keys, keys[1:]):
        if t <= b:
            u = slide(t, a, b)
            return tuple(p + u*(q-p) for p, q in zip(start, end, strict=True))
    return keys[-1][1:]


def value(t, *keys):
    return at(t, *keys)[0]


def branch(t, take):
    if t < BRANCH:
        return "start"
    if t >= RETURN:
        return "last"
    return take


# Thumb and forefinger pads, in studio space. Work at the nearer lip of the frame.
MEET = (BRANCH-1, 18.7, -10.6, 39.8)
BRACE = (BRANCH-1, 18.9, 10.9, 39.5)
READY = (RETURN, 18.45, -6.7, 41.2)
HOLD = (RETURN, 18.42, 7.9, 40.5)


def hands(t, mode, catch):
    near = {
        "test": [(88, 18.3, -11, 46.2), (96, 22.8, -3.3, 39.85),
                 (102, 23.1, -2.94, 38.66), (106, 22.61, -3.98, 42.3),
                 (112, 22.9, -3.05, 38.73), (118, 22.17, -4.82, 41.5),
                 (128, 17.52, -10.22, 40.56)],
        "hide": [(84, 18.8, -9.1, 43.2), (93, 24.5, -1.67, 40.53),
                 (96, 24.73, -1.97, 38.8), (103, 24.62, -2.04, 38.97),
                 (122, 24.61, -2, 38.95), (130, 20, -3.23, 42.8)],
        "working": [(87, 19.7, -6.4, 39.7), (93, 19.2, -5.1, 41.7),
                    (103, 17.26, -15.8, 44.31), (111, 19.6, -6.1, 39.6),
                    (119, 18.3, -6.2, 42.25), (129, 17.42, -15.04, 43.94)],
    }[mode]
    far = {
        "test": [(89, 18.9, 11.42, 39.55), (101, 19, 11.8, 39.42),
                 (119, 19.12, 11.58, 39.78), (130, 19.22, 8.4, 41.33)],
        "hide": [(83, 18.5, 10.21, 40.52), (94, 23.42, 2.69, 41.17),
                 (100, 23.72, 2.91, 39.36), (124, 23.61, 2.81, 39.45),
                 (132, 19.8, 6.74, 42.1)],
        "working": [(88, 18.52, 6.8, 40.6), (102, 19.5, 7.3, 39.81),
                    (112, 17.14, 14.34, 44.1), (127, 19.5, 7.3, 39.81),
                    (136, 17.23, 13, 42.77)],
    }[mode]
    a = at(t, (0, 18, -13.3, 42), (8, 18.9, -7.17, 40.4), (16, 19.58, -5.18, 40.6),
           (21, 17.8, -11, 42.83), (26, 12, -20.7, 49.65), (36, 11.4, -19.11, 47.97),
           (43, 13.6, -18.8, 47.7), (51, 19.6, -8.65, 42.6), (57, 20.1, -5.78, catch),
           (62, 19.3, -8.24, 41.1), (70, 15.57, -17.13, 44.32), (74, 16, -16.6, 43.61),
           MEET, *near, READY, (148, 18.82, -5.21, 40.4), (158, 16, -16.7, 43.4),
           (167, 18, -13.3, 42))
    b = at(t, (0, 18, 10.1, 41.5), (12, 18.97, 6.31, 40.3), (18, 19.28, 7.41, 41.1),
           (26, 16.23, 13.5, 43.6), (39, 16.68, 13.7, 42.8), (56, 18.83, 12.19, 39.88),
           (62, 18.4, 10.86, 41.4), (70, 16.8, 16.91, 44.22), (74, 17.3, 15.2, 43.66),
           BRACE, *far, HOLD, (149, 18.69, 6.38, 40.5), (159, 16.86, 15.86, 43.93),
           (167, 18, 10.1, 41.5))
    return a, b


def play(t, take, catch=40.47):
    look, mode = TAKES[take]
    breath = sin(t*2*pi / 71)
    half = sin(t*2*pi / 33)
    a, b = hands(t, mode, catch)
    gap = value(t, (0, .17), (19, .18), (25, 4.46), (30, 3.79), (38, 3.99),
                (60, 3.87), (64, 3.32), (70, .09), (74, .29), (80, .18))
    grip = 1 - slide(t, 19, 24) + slide(t, 49, 57)
    glance = 0. if look != "door" else value(t, (79, 0), (90, 1.035), (95, .96),
                                               (109, .98), (116, 1.01), (129, -.025), (137, 0))
    study = 0. if look != "toward" else value(t, (79, 0), (92, .93), (100, 1),
                                               (106, .38), (113, 1), (126, .18), (136, 0))
    busy = 0. if look != "working" else value(t, (79, 0), (90, 1), (102, -.7), (112, 1),
                                               (125, -.6), (132, .3), (138, 0))
    shock = value(t, (19, 0), (26, 1), (31, .8), (36, .75), (46, 0))
    bend = value(t, (0, .15), (15, .55), (21, -.13), (28, -.75), (38, -.32),
                 (48, .96), (57, 1), (62, .73), (71, -.62), (79, .24),
                 (91, .27), (121, .32), (140, .47), (150, .74), (157, -.4), (167, .15))
    lean = 6.6 + bend*4.3 + breath*.42
    pitch = 13.6 + bend*4.16 - shock*8.3 - glance*23.7 + study*5.5 + busy*3.4 + .5*breath
    yaw = -5.5 - 8*shock + 77*glance - study*5.7 + 4.8*busy + .85*half
    roll = -3.3 + 8*shock + 10*study + 5*glance + .81*breath
    blink = max(value(t, (k-2, 0), (k, 1), (k+2.9, 0)) for k in (21, 47, 81, 127, 153))
    return dict(left=a, right=b, catch=catch, gap=gap, grip=grip, lift=shock,
                pitch=pitch, yaw=yaw, roll=roll, bend=bend, lean=lean,
                blink=blink, breath=breath, continued=(mode=="working" and BRANCH <= t < RETURN))
