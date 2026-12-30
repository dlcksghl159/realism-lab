def rank(events):
    # SPDX-License-Identifier: MIT
    pressure = peak = 0
    previous = events[0][0]
    attempts = {}
    last_failure = last_plan = None

    for age, kind, result, action, target in events:
        pressure = pressure * 90 // (90 + previous - age)
        previous = age
        if kind == "plan":
            retry = last_plan is not None and last_plan - age <= 90
            if result == 1:
                pressure //= 5
                attempts.clear()
                last_failure = last_plan = None
            else:
                pressure += (450 + 300 * retry) if result == -1 else 70 * retry
                last_plan = age
        else:
            key = (action, target)
            known = action > 0 and target > 0
            prior = attempts.get(key)
            retry = prior is not None and prior[0] - age <= 45
            if result == 1:
                pressure = pressure * (6 if retry else 9) // 10
                attempts.pop(key, None)
                last_failure = None
            else:
                if result == -1:
                    pressure += 120
                    if retry:
                        pressure += 230 if prior[1] == -1 else 100
                    elif last_failure and last_failure[0] - age <= 20:
                        _, a, t = last_failure
                        pressure += 60
                        if known and a and t and ((a == action) != (t == target)):
                            pressure += 40
                    last_failure = (age, action, target)
                elif retry:
                    pressure += 35
                if known:
                    attempts[key] = (age, result)
        peak = max(peak, pressure * 120 // (120 + age))

    return peak + 2 * (pressure * 90 // (90 + previous))
