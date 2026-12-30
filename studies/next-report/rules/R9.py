def rank(events):
    # SPDX-License-Identifier: MIT
    friction = 0
    attempts = []
    failed_plans = []
    for age, kind, result, action, target in events:
        weight = 900000 // (30 + age) ** 2
        if kind == "plan":
            if result == 1:
                friction = (friction + sum(v for _, v in failed_plans)) // 8
                attempts.clear()
                failed_plans.clear()
            elif result == -1:
                retries = sum(t - age <= 90 for t, _ in failed_plans)
                failed_plans.append((age, weight * (6 + 3 * retries)))
                failed_plans = failed_plans[-3:]
            continue

        if result == 1:
            friction //= 3
            attempts.clear()
            continue

        repeats = 0
        related = 0
        for t, a, b in attempts:
            if t - age > 40:
                continue
            if (action or target) and (a, b) == (action, target):
                repeats += 1
            elif target and b == target:
                related += 1

        friction = friction * 9 // 10
        if result == -1:
            friction += weight * (2 + min(5, 2 * repeats + related))
        elif repeats >= 2:
            friction += weight
        attempts.append((age, action, target))
        attempts = attempts[-6:]

    return friction + sum(v for _, v in failed_plans)
