"""Read four CC BY 4.0 CSVs locally. Return intervals in memory, dropping identifiers."""

from collections import Counter, defaultdict
import csv
from dataclasses import dataclass
from datetime import datetime, timedelta
from hashlib import sha256
from io import StringIO

DIGEST = {
    "events": "26886650dd8a4dfae657f976b3276673045879b11f6fe187dfb7312084ef5b8d",
    "surveys": "88697be24071f639b9a23dc4d01d755b1a49b4ebde9b0c609abf7fbd10121a82",
    "sessions": "02cf02566b0e87709a4aac080d3252b03d97068d1c7f20875b50b8d0b58cebea",
    "interventions": "e12c33e5a0b9c5814f1dcd59e601fa68cdff30834ed8560ee6f8ffd42927fa6b",
}
OUTCOMES = {"engagement", "neutral", "frustration", "confusion", "boredom"}


@dataclass(frozen=True)
class Interval:
    events: tuple
    emotions: frozenset
    intervention: bool
    until_prompt: bool


def load(folder, stem, prefix=""):
    data = (folder / (prefix + stem + ".csv")).read_bytes()
    if sha256(data).hexdigest() != DIGEST[stem]:
        raise ValueError("Expected the original v1 file for " + stem)
    return list(csv.DictReader(StringIO(data.decode("utf8"))))


def encode(current, end):
    actions, targets = {"": 0}, {"": 0}
    events = []
    for time, r in current:
        result = {"success": 1, "failure": -1, "": 0}[r["Result"]]
        age = int((end - time).total_seconds())
        assert age >= 0
        action = actions.setdefault(r["Utility"], len(actions))
        target = targets.setdefault(r["Hit"], len(targets))
        assert r["Type"] == "interaction" or (not action and not target)
        events.append((age, r["Type"], result, action, target))
    return tuple(events)


def read(folder, prefix=""):
    raw = load(folder, "events", prefix)
    pilot = raw[20 - 2]["SessionID"]
    sessions = load(folder, "sessions", prefix)
    surveys = load(folder, "surveys", prefix)
    help_rows = load(folder, "interventions", prefix)
    assert (len(raw), len(sessions), len(surveys), len(help_rows)) == (4078, 40, 747, 100)
    assert len({s["SessionID"] for s in sessions}) == 40
    events, alerts, labels = defaultdict(list), defaultdict(list), {}
    for r in raw:
        events[r["SessionID"]].append((datetime.fromisoformat(r["Timestamp"]), r))
    for r in surveys:
        feelings = frozenset((r["Emotion1"], r["Emotion2"])) - {""}
        assert r["Emotion1"] and feelings <= OUTCOMES
        labels[r["SessionID"], datetime.fromisoformat(r["Timestamp"])] = feelings
    for r in help_rows:
        alerts[r["SessionID"]].append(datetime.strptime(r["Timestamp"], "%Y%m%d%H%M"))
    assert len(labels) == 747
    accounting = Counter()
    records = []
    for visit in sessions:
        sid = visit["SessionID"]
        series = events[sid]
        assert series == sorted(series, key=lambda x: x[0])
        # Include a minute when any second could be in the interval, including its endpoints.
        def flagged(start, stop):
            return any(start < minute + timedelta(minutes=1) and stop >= minute for minute in alerts[sid])

        start = datetime.fromisoformat(visit["Timestamp"])
        assert start <= series[0][0]
        current, intervals, end = [], [], None
        activity = Counter()
        prompts = set()
        for t, r in series:
            if r["Type"] in ("interaction", "plan"):
                if end is None:
                    current.append((t, r))
                else:
                    activity["during"] += 1
                continue
            if r["Type"] != "survey":
                continue
            if r["Description"] == "Survey popped up.":
                assert end is None and t >= start
                end = t
                prompts.add(t)
            else:
                assert r["Description"] == "Survey submitted by user." and end is not None
                encoded = encode(current, end)
                answer = labels.pop((sid, t))
                intervals.append(Interval(encoded, answer, flagged(start, t), flagged(start, end)))
                activity["candidate_events"] += len(encoded)
                activity["on_prompt_second"] += sum(e[0] == 0 for e in encoded)
                current, start, end = [], t, None
        assert end is None and intervals
        if sid == pilot:
            accounting["pilot_reports"] += len(intervals)
            continue
        activity["after_last"] += len(current)
        activity["reports"] += len(intervals)
        activity["empty"] += sum(not a.events for a in intervals)
        activity["eligible"] += sum(bool(a.events) for a in intervals)
        activity["eligible_frustration"] += sum(
            bool(a.events) and "frustration" in a.emotions for a in intervals
        )
        assert len(prompts) == len(intervals)
        accounting.update(activity)
        records.append((visit["Version"], tuple(intervals)))
    assert not labels and len(records) == 39
    accounting["sessions"] = len(records)
    return records, accounting
