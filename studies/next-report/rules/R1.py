def rank(events):
    # SPDX-License-Identifier: MIT
    interactions = plans = peak = misses = 0
    seen = {}
    last_plan = None
    previous = events[0][0]
    burst = 0

    for seconds, kind, result, action, target in events:
        if seconds != previous:
            burst = 0
            if previous - seconds > 30:
                misses = 0
            previous = seconds

        plan = kind == "plan"
        if result == 1:
            misses = 0
            seen.clear()
            if plan:
                interactions = plans = 0
                last_plan = None
            else:
                interactions = interactions * 2 // 3
            continue

        if plan:
            retry = last_plan is not None and last_plan - seconds <= 45
            last_plan = seconds
        else:
            key = (action, target)
            retry = key in seen and seen[key] - seconds <= 20
            if target or action:
                seen[key] = seconds

        if result == -1:
            points = (6 if plan else 3) + min(misses, 3) + 3 * retry
            misses += 1
        else:
            points = (2 if plan else 1) * retry

        if points:
            weight = points * 4800 // ((24 + seconds) * (2 + burst))
            burst += 1
            if plan:
                plans += weight
            else:
                interactions += weight
            peak = max(peak, interactions + plans)

    return 4 * (interactions + plans) + peak
