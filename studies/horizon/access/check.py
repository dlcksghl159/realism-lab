# SPDX-License-Identifier: MIT
"""Check the recorded tables, or emit the schedules and transcript groups as CSV."""

import argparse
import csv
import sys
from collections import Counter, defaultdict
from itertools import product
from pathlib import Path
from typing import NamedTuple

RULES = ("Arrival", "Object", "Visit", "Same words", "Request")
READY = (0, 2, 4)
PROBES = range(1, 17)
REPLAY = 20
END = 32
KEY_LENGTH = 4
FULL_LENGTH = 7
ALIASES = {"B": "Birch", "D": "Drift"}


class Label(NamedTuple):
    column: str
    row: str
    value: str
    role: str

    @property
    def identity(self):
        return self.column, self.row, self.role

    def __str__(self):
        return f"{self.column}{self.row} {self.value} {self.role}"


def labels(roles):
    return tuple(Label(*args) for args in product("BD", "47", ("cold", "warm"), roles))


GAUGES = labels(("gauge",))
BOTH = labels(("gauge", "valve"))


def require(condition, message):
    if not condition:
        raise ValueError(message)


class Delivery(NamedTuple):
    first_key: int | None
    wrong_key: bool
    former_value: bool
    requested_replay: bool
    repeated_words: bool


def deliver(old, current, ready, late, duplicate, rule):
    """Each callback is (arrival time, originating request). Stop on replacement."""
    events = [(ready, 2), (REPLAY, 3)]
    if late is not None:
        events.append((late, 1))
    if duplicate is not None:
        events.append((duplicate, 2))
    accepted = []
    last_words = None
    served = set()
    for time, request in sorted(events):
        words = old if request == 1 else current
        active = 2 if time < REPLAY else 3
        if rule == "Object" and words.identity != current.identity:
            continue
        if rule in ("Visit", "Same words", "Request") and request == 1:
            continue
        if rule == "Same words" and words == last_words:
            continue
        if rule == "Request" and (request != active or request in served):
            continue
        accepted.append((time, request))
        last_words = words
        served.add(request)

    first = None
    wrong = requested = repeated = False
    for index, (start, request) in enumerate(accepted):
        end = accepted[index + 1][0] if index + 1 < len(accepted) else END
        if start + KEY_LENGTH <= min(end, REPLAY):
            if request == 2 and first is None:
                first = start + KEY_LENGTH
            if request == 1 and old != current:
                wrong = True
        if start >= REPLAY and start + FULL_LENGTH <= end:
            requested |= request == 3
            repeated |= request != 1 or old == current
    return Delivery(first, wrong, wrong and old.identity == current.identity, requested, repeated)


def deliveries():
    for old, current, ready, late in product(GAUGES, GAUGES, READY, (None, *range(17))):
        for duplicate, rule in product((None, ready + 3, 22), RULES):
            output = deliver(old, current, ready, late, duplicate, rule)
            yield (old, current, ready, late, duplicate, rule), output


def delivery_tables():
    totals = defaultdict(Counter)
    for settings, row in deliveries():
        old, current, ready, _, _, rule = settings
        total = totals[rule]
        total["n"] += 1
        if row.first_key is not None:
            total["ready"] += sum(t >= row.first_key for t in PROBES)
        total["wrong"] += row.wrong_key
        total["former"] += row.former_value
        total["return"] += old.identity == current.identity and old != current
        total["requested"] += row.requested_replay
        total["repeated"] += row.repeated_words
        if rule == "Request":
            require(row == Delivery(ready + KEY_LENGTH, False, False, True, True), settings)
        if rule in ("Visit", "Same words"):
            require(not row.wrong_key, settings)

    n = len(GAUGES) ** 2 * len(READY) * 18 * 3
    require(all(c["n"] == n and c["return"] == n // 8 for c in totals.values()), "unmatched schedules")
    lines = [
        "## Which reply got through?",
        "",
        f"Each row uses {n:,} schedules and {n * len(PROBES):,} probes. "
        f"Of those schedules, {n // 8:,} revisit the same address with a changed value.",
        "",
        "| Rule | Current pair by probe | Wrong pair | Of which, former value | Replay by request | Replay by words |",
        "| --- | ---: | ---: | ---: | ---: | ---: |",
    ]
    for rule in RULES:
        c = totals[rule]
        lines.append(
            f"| {rule} | {c['ready']:,} | {c['wrong']:,} | {c['former']:,} "
            f"| {c['requested']:,} | {c['repeated']:,} |"
        )

    lines.extend(
        [
            "",
            "Only the first count is per probe. The rest are counts of schedules. "
            "A correct pair can finish before a wrong one displaces it. "
            "Replay by words credits any full matching delivery starting at or after the replay request.",
            "",
            "### Move one duplicate",
            "",
            "With an immediate current reply and no earlier visit returning, "
            "move its duplicate to each integer from 1 through 32.",
            "",
            "| Rule | Duplicate times that prevent the requested replay from finishing |",
            "| --- | --- |",
        ]
    )
    for rule in RULES:
        missed = [
            t
            for t in range(1, END + 1)
            if not deliver(GAUGES[0], GAUGES[1], 0, None, t, rule).requested_replay
        ]
        if rule == "Request":
            require(not missed, rule)
        elif rule == "Same words":
            require(len(missed) == END, rule)
        else:
            require(missed == list(range(REPLAY + 1, REPLAY + FULL_LENGTH)), rule)
        interval = f"{missed[0]} through {missed[-1]}" if missed else "None"
        lines.append(f"| {rule} | {interval} |")
    return lines


class Layout(NamedTuple):
    word: bool
    value_first: bool

    def __str__(self):
        column = "Word" if self.word else "Letter"
        order = "value then role" if self.value_first else "role then value"
        return f"{column}, {order}"


LAYOUTS = tuple(Layout(*pair) for pair in product((False, True), repeat=2))
SCENES = ((GAUGES, "Intact"), (GAUGES, "Letters merged"), (GAUGES, "Rows merged"), (BOTH, "Intact"))


def prefix(label, layout, loss, available, word_length):
    """Observe whole symbols only. All choices share timing for a given layout."""
    if layout.word:
        column = ALIASES[label.column], word_length
    else:
        column = ("?" if loss == "Letters merged" else label.column), 1
    row = ("?" if loss == "Rows merged" else label.row), 1
    role, value = (label.role, 3), (label.value, 2)
    tail = (value, role) if layout.value_first else (role, value)
    result = []
    for token, duration in (column, row, *tail):
        if available < duration:
            break
        result.append(token)
        available -= duration
    return tuple(result)


def groups(scene, layout, loss, word_length=3):
    for ready, probe in product(READY, PROBES):
        possible = defaultdict(list)
        for label in scene:
            visible = prefix(label, layout, loss, probe - ready, word_length)
            possible[visible].append(label)
        for words, candidates in possible.items():
            yield ready, probe, words, candidates


def count_unique(scene, layout, loss, word_length=3):
    observations = objects = pairs = 0
    for _, _, _, candidates in groups(scene, layout, loss, word_length):
        observations += len(candidates)
        if len({c.identity for c in candidates}) == 1:
            objects += len(candidates)
        if len(candidates) == 1:
            pairs += 1

    # Independent closed form. A missing dimension prevents every identification.
    address = (word_length if layout.word else 1) + 1
    need_role = scene == BOTH
    object_cost = address + ((5 if layout.value_first else 3) if need_role else 0)
    pair_cost = address + (5 if need_role or not layout.value_first else 2)
    lost = loss == "Rows merged" or (loss == "Letters merged" and not layout.word)

    def expected(cost):
        if lost:
            return 0
        return len(scene) * sum(max(0, PROBES.stop - ready - cost) for ready in READY)

    require(observations == len(scene) * len(READY) * len(PROBES), "missing transcript")
    require(
        (objects, pairs) == (expected(object_cost), expected(pair_cost)), (layout, loss, word_length)
    )
    return observations, objects, pairs


def label_tables():
    lines = [
        "## Which labels can be told apart?",
        "",
        "Count each possible label at each response time and probe. "
        "Each row reports unique identifications. The column word takes 3 units here.",
        "",
        "| Objects at each address | Transcript | Layout after the address | Probes | Object | Object and value |",
        "| --- | --- | --- | ---: | ---: | ---: |",
    ]
    for (scene, loss), layout in product(SCENES, LAYOUTS):
        kind = "Gauge" if scene == GAUGES else "Gauge and valve"
        n, objects, pairs = count_unique(scene, layout, loss)
        lines.append(f"| {kind} | {loss} | {layout} | {n} | {objects} | {pairs} |")

    lines.extend(
        [
            "",
            "### Give the column word more time",
            "",
            "One gauge at each address, value before role. "
            "Merging short letters leaves the words unchanged. Counts out of 384.",
            "",
            "| Word duration | Object | Object and value |",
            "| ---: | ---: | ---: |",
        ]
    )
    for duration in range(1, 6):
        layout = Layout(True, True)
        result = count_unique(GAUGES, layout, "Intact", duration)
        require(result == count_unique(GAUGES, layout, "Letters merged", duration), duration)
        lines.append(f"| {duration} | {result[1]} | {result[2]} |")
    return lines


def report():
    current = Label("B", "4", "cold", "gauge")
    old = current._replace(value="warm")
    require(
        deliver(old, current, 2, 5, None, "Object") == Delivery(None, True, True, True, True),
        "former value should replace current label",
    )
    require(deliver(old, current, 2, 6, None, "Object").first_key == 6, "completion on boundary")
    require(deliver(old, current, 2, 2, None, "Object").first_key == 6, "same-time ordering")
    lines = [
        "# Matched schedules and transcript groups",
        "",
        "[Design](plan.md) · [Interpretation](README.md)",
        "",
    ]
    return "\n".join([*lines, *delivery_tables(), "", *label_tables(), ""])


def export(mode):
    writer = csv.writer(sys.stdout, lineterminator="\n")
    if mode == "callbacks":
        writer.writerow(("former", "current", "ready", "late", "duplicate", "rule", *Delivery._fields))
        for settings, result in deliveries():
            writer.writerow((*settings, *result))
    else:
        writer.writerow(("labels", "loss", "layout", "ready", "probe", "prefix", "candidates"))
        for (scene, loss), layout in product(SCENES, LAYOUTS):
            for ready, probe, words, candidates in groups(scene, layout, loss):
                writer.writerow(
                    (
                        len(scene),
                        loss,
                        layout,
                        ready,
                        probe,
                        " ".join(words),
                        " | ".join(map(str, candidates)),
                    )
                )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--rows", choices=("callbacks", "labels"), help="emit checked observations as CSV"
    )
    args = parser.parse_args()
    expected = Path(__file__).with_name("results.md").read_text(encoding="utf-8")
    if expected != report():
        raise SystemExit("Mismatch in studies/horizon/access/results.md")
    if args.rows:
        export(args.rows)
    else:
        print("OK: matched replies, replay boundaries and prefix groups agree with results.md")


if __name__ == "__main__":
    main()
