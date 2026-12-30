def rank(events):
    # SPDX-License-Identifier: MIT
    pending = {}
    last_failure = {}
    history = 0
    for i, (t, kind, result, action, target) in enumerate(events):
        plan = kind == "plan"
        key = "plan" if plan else (action, target) if action and target else i
        if result == 1:
            if plan:
                pending.clear()
                last_failure.clear()
            else:
                pending.pop(key, None)
                last_failure.pop(key, None)
            continue
        if result != -1:
            continue
        weight = 3600 // (45 + t)
        cost = 5 if plan else 2
        if key in last_failure:
            cost += 4
            if last_failure[key] == t:
                weight //= 3
            if not plan and i >= 2 and action and target:
                _, k, r, a, b = events[i - 1]
                if (events[i - 2][1:] == (kind, -1, action, target)
                        and k == kind and a and b
                        and ((a == action) != (b == target))):
                    cost += 3 if r == 1 else 1
        evidence = weight * cost
        history += evidence
        pending[key] = pending.get(key, 0) + evidence
        last_failure[key] = t
    return history + sum(pending.values()) + 2 * max(pending.values(), default=0)
