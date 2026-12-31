"""Independent sign calculation using map components and frequency cubed."""
from math import cos, exp, pi, sin


def axis(degrees):
    angle = degrees * pi / 180
    return sin(angle), cos(angle)


def project(direction, right):
    east, north = axis(float(direction) + 180)
    return east * right[0] + north * right[1]


def average(values, weights):
    total = sum(weights)
    return sum(v * w for v, w in zip(values, weights)) / total if total else 0.0


def verify(dataset, records):
    f = [i/10000 for i in range(325, 926, 50)]
    f += [i/100 for i in range(10, 36)] + [i/1000 for i in range(365, 486, 20)]
    lines = {r[0]: r for r in (s.split("\t") for s in dataset.splitlines()[1:])}
    checked = 0
    for name, small, large, margin in [("primary", 2, 12, .1), ("blur", 3, 9, .1),
                                        ("margin", 2, 12, .2)]:
        for pair in records[name]:
            # The archive checks handle absent or unusable fields.
            if pair.fixed == "unknown":
                continue
            s, a, r, b, t = [cell.split() for cell in lines[pair.day][3:]]
            right = axis(pair.axis)
            tracking = pair.moving != "unknown"
            energies, fixed, moving = [], [], []
            for i, freq in enumerate(f):
                width = .005 if i < 13 else .01 if i < 39 else .02
                e = float(s[i]) * width
                energies.append(e)
                m = float(r[i]) / 100 * project(a[i], right) if e and float(r[i]) else 0
                fixed.append(m)
                if tracking and e:
                    spread = float(t[i]) / 100
                    n = .5 * (1 - spread)
                    if spread:
                        n += spread * project(b[i], right)**2
                    moving.append(m - 7 * 2*pi * freq / 9.81 * n)
                else:
                    moving.append(0)

            unfiltered = [e * hz**3 for e, hz in zip(energies, f)]
            one = [average(fixed, unfiltered)] * 46
            two = ([average(fixed[:16], unfiltered[:16])] * 16
                   + [average(fixed[16:], unfiltered[16:])] * 30)
            states = ["", "", "", ""] if tracking else ["", "", ""]
            for sigma in (small, large):
                power = [e * exp(-((2*pi*hz)**2 * sigma / 9.81)**2)
                         for e, hz in zip(energies, f)]
                if sum(power) < (0.25 / 4)**2:
                    states = ["low"] * len(states)
                    break
                weights = [p * hz**3 for p, hz in zip(power, f)]
                for j, field in zip(range(len(states)), (fixed, one, two, moving)):
                    value = average(field, weights)
                    states[j] += "R" if value >= margin else "L" if value <= -margin else "."
            if states != list(pair[2:2+len(states)]):
                raise ValueError(f"Direction mismatch at {name} {pair.day} {pair.axis}")
            checked += len(states)
    return checked
