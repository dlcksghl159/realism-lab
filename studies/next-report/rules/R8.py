def rank(events):
    # SPDX-License-Identifier: MIT
    missed = {}
    attempts = []
    smooth = progress = 0
    for age, kind, result, action, target in events:
        if result == 0:
            continue
        plan = kind == "plan"
        known = plan or (action != 0 and target != 0)
        key = (kind, action, target)
        if result == 1:
            smooth = min(3, smooth + 1)
            if plan:
                progress += 12
                missed.clear()
            else:
                progress += 3 if key in missed else 1
                missed.pop(key, None)
            continue
        strength = (10 if plan else 4) + 2 * smooth
        smooth = 0
        if known:
            if key in missed and missed[key] > age:
                strength += 8
            missed[key] = age
        attempts.append((age, strength, progress))
    peaks = {}
    for age, strength, before in attempts:
        value = 10000 * strength // ((24 + age) * (4 + progress - before))
        peaks[age] = max(peaks.get(age, 0), value)
    return sum(sorted(peaks.values(), reverse=True)[:5])
