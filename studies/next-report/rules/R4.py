def rank(events):
    # SPDX-License-Identifier: MIT
    plans = friction = peak = relief = 0
    failed = set()
    tested = False
    streak = 0
    previous = None
    for event in events:
        if event == previous:
            continue
        previous = event
        age, kind, result, action, target = event
        weight = 3600 // (40 + age)
        pair = (action, target)
        known = action != 0 and target != 0
        if result == 0:
            continue
        if kind == "plan":
            if result < 0:
                plans += weight * (8 if tested else 5)
                tested = True
                relief //= 2
            else:
                plans //= 8
                friction //= 8
                relief = 4 * weight
                tested = False
                failed.clear()
                streak = 0
        elif result < 0:
            friction += weight * (1 + min(streak, 2) + 3 * (pair in failed))
            streak += 1
            if known:
                failed.add(pair)
            relief //= 2
        else:
            if pair in failed:
                friction //= 2
                failed.remove(pair)
            else:
                friction = 4 * friction // 5
            streak = 0
            relief = max(relief, weight)
        peak = max(peak, plans + friction)
    return 4 * (plans + friction) + peak - relief
