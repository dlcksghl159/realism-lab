"""Measure visual warning and command windows from integer microseconds. See playtest.md."""

import argparse
import json
from pathlib import Path
import sys

REQUIRED = {"id", "basis", "start_us", "close_us", "pictures"}
OPTIONAL = {"sound_us", "press_us", "handled_us"}


def stamp(value, name):
    if type(value) is not int:
        raise ValueError(f"{name} needs integer microseconds")
    return value


def measure(data):
    """A picture [time_us, visible] lasts until its successor. Start included, close excluded."""
    if not isinstance(data, dict) or not REQUIRED <= data.keys() <= REQUIRED | OPTIONAL:
        raise ValueError("check required and optional fields in references/playtest.md")
    if not isinstance(data["id"], str) or not data["id"].strip():
        raise ValueError("missing event ID")
    if data["basis"] not in ("model", "capture", "submitted"):
        raise ValueError("use model, capture or submitted as the timing basis")
    start = stamp(data["start_us"], "start")
    close = stamp(data["close_us"], "close")
    pictures = data["pictures"]
    if start >= close or not isinstance(pictures, list) or len(pictures) < 2:
        raise ValueError("need a positive window and at least two pictures")
    prev = first = None
    visible = False
    count = duration = 0
    for item in pictures:
        if not isinstance(item, (list, tuple)) or len(item) != 2 or type(item[1]) is not bool:
            raise ValueError("each picture must be [time_us, boolean]")
        now = stamp(item[0], "picture")
        if prev is not None:
            if now <= prev:
                raise ValueError("picture times must strictly increase")
            if visible and start <= prev < close:
                count += 1
                if first is None:
                    first = prev
                duration += min(now, close) - prev
        prev, visible = now, item[1]
        if visible and now < start:
            raise ValueError("warning present before start, check event identity or clock origin")
    if pictures[0][0] > start or prev < close:
        raise ValueError("pictures must cover the entire window")

    times = {k: stamp(data[k], k) if data.get(k) is not None else None for k in OPTIONAL}
    sound, press, handled = (times[k] for k in ("sound_us", "press_us", "handled_us"))
    if sound is not None and sound < start:
        raise ValueError("move the start to include the sound")
    if handled is not None and (press is None or handled < press):
        raise ValueError("a handled action needs a press at or before handling")

    def phase(value):
        if value is None:
            return None
        if value < start:
            return "early"
        return "inside" if value < close else "late"

    visual = close - first if first is not None else 0
    audio = max(0, close - sound) if sound is not None else 0
    return dict(
        id=data["id"],
        basis=data["basis"],
        first_visual_us=first,
        pictures=count,
        visible_us=duration,
        visual_lead_us=visual,
        sound_lead_us=audio,
        either_lead_us=max(visual, audio),
        press=phase(press),
        handled=phase(handled),
        delivery_us=None if handled is None else handled - press,
    )


def read(lines):
    seen = set()
    for line_number, line in enumerate(lines, 1):
        if not line.strip():
            continue
        try:
            row = measure(json.loads(line))
            if row["id"] in seen:
                raise ValueError("duplicate event ID")
            seen.add(row["id"])
        except ValueError as exc:
            raise ValueError(f"line {line_number}: {exc}") from exc
        yield row
    if not seen:
        raise ValueError("no events")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("events", type=Path, help="one JSON object per warning")
    path = parser.parse_args().events
    try:
        with path.open(encoding="utf-8-sig") as f:
            results = list(read(f))
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf8")
    for row in results:
        print(json.dumps(row, ensure_ascii=False))


if __name__ == "__main__":
    main()
