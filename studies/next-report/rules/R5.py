# SPDX-License-Identifier: MIT
def rank(events):
    failed = set()
    previous = None
    pressure = history = progress = activity = 0
    for seconds, kind, result, action, target in events:
        weight = 5400 // (60 + seconds)
        plan = kind == "plan"
        key = (kind, action, target) if plan or target else None
        activity += weight if result else weight // 4
        if result == 1:
            pressure = pressure // 5 if plan else pressure * 2 // 3
            progress += weight * (4 if plan else 1)
            failed.clear()
        else:
            points = 0
            if result == -1:
                points = 7 if plan else 3
                if key is not None:
                    if key in failed:
                        points += 5
                    failed.add(key)
            elif key is not None and key == previous:
                points = 2 if key in failed else 1
            pressure += weight * points
            history += weight * points
        previous = key
    return 1000 * (4 * pressure + history - progress) // (450 + activity)
