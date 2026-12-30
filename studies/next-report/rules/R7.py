def rank(events):
    # SPDX-License-Identifier: MIT
    recent = []
    pressure = 0
    for event in events:
        if recent and event == recent[-1]:
            continue
        age, kind, result, action, target = event
        plan = kind == "plan"
        if result == 1:
            pressure //= 6 if plan else 2
            if plan:
                recent.clear()
        elif result == -1:
            changed = False
            bonus = 0
            for t, k, r, a, b in reversed(recent):
                if t - age > 40:
                    break
                if plan:
                    if k == "interaction":
                        changed = True
                    elif r:
                        if r == -1:
                            bonus = 6 if changed else 3
                        break
                elif k == "interaction":
                    if (a, b) == (action, target) and (action or target):
                        if r:
                            if r == -1:
                                bonus = 7 if changed else 4
                                if not (action and target):
                                    bonus //= 2
                            break
                    elif a and b and action and target:
                        if (a == action) != (b == target):
                            changed = True
            gain = (4 if plan else 2) + bonus
            pressure = pressure * 4 // 5 + gain * 1800 // (18 + age)
        else:
            pressure = pressure * 9 // 10
        recent.append(event)
        recent = recent[-10:]
    return pressure
