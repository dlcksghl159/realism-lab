def rank(events):
    # SPDX-License-Identifier: MIT
    later = {}
    cleared = False
    pressure = attempts = 0
    for age, kind, result, action, target in reversed(events):
        plan = kind == "plan"
        key = (kind, action, target)
        identifiable = plan or (action != 0 and target != 0)
        followup = later.get(key)
        weight = 30000 // (30 + age)
        if result:
            attempts += weight * (2 if plan else 1)
        if result == 1:
            cleared = cleared or plan
        else:
            strength = (6 if plan else 3) if result == -1 else 0
            if followup is not None:
                gap = age - followup[0]
                if followup[1] == 1:
                    weight //= 2
                elif 0 < gap <= (45 if plan else 15):
                    strength += 4 if result == followup[1] == -1 else 1
            if cleared:
                weight //= 2
            pressure += weight * strength
        if identifiable:
            later[key] = (age, result)
    return 10000 * pressure // (5000 + attempts)
