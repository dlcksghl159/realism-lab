"""Check the published Beacon Run observations offline. Python 3.10+, MIT."""

from html.parser import HTMLParser
from itertools import product
from pathlib import Path
import csv
import json
import re

HERE = Path(__file__).resolve().parent


def require(condition, problem):
    if not condition:
        raise SystemExit(f"Beacon Run check failed. {problem}")


def read(name):
    return (HERE / name).read_text(encoding="utf-8")


def table(name, headers, keys):
    reader = csv.DictReader(read(name + ".tsv").splitlines(), delimiter="\t")
    fields = headers.split()
    require(reader.fieldnames == fields, f"{name}.tsv header")
    rows = {}
    for n, data in enumerate(reader, 2):
        require(None not in data and all(data.values()), f"{name}.tsv row {n}")
        key = tuple(data[f] for f in fields[:keys])
        require(key not in rows, f"Duplicate {name} row {key}")
        rows[key] = tuple(data[f] for f in fields[keys:])
    return rows


def verify(rows, schedule):
    require(set(rows) == set(schedule), f"Missing or extra trials {set(rows) ^ set(schedule)}")
    for trial, expected in schedule.items():
        require(rows[trial] == expected, f"Trial {trial} returned {rows[trial]}. Expected {expected}.")


def check_keys():
    measured = table(
        "keys",
        "profile lookup visit direction start moved pier_in pier_out prompt delivered "
        "c_delta k_delta fired held total pre_same after_c_same sea_end_same", 3
    )
    schedule = {}
    for profile, lookup in product(("C", "K"), ("saved", "factory")):
        current = profile if lookup == "saved" else "K"
        pier, boat = 2, 3
        for visit, (key, step) in enumerate((("D", 1), ("A", -1)), 1):
            after_c = int(current == "C")
            # Both candidates are tried each visit. Exactly one should fire.
            schedule[profile, lookup, str(visit)] = (
                key, str(boat), str(boat + step), str(pier), str(pier + step),
                profile, key + "CK", str(after_c), str(1 - after_c), current,
                key, str(visit), "1", str(int(profile == "K")), "1"
            )
            boat += step
            pier += step
    verify(measured, schedule)


def check_focus():
    measured = table(
        "focus",
        "layer device policy pointer at_press on_down after_click marker next accepted count events", 4
    )
    choices = {
        "harbor": ("play", "calibrate", "call"),
        "radio": ("radioAim", "radioKeys", "radioEnd"),
    }
    schedule = {}
    success = {}
    for layer, device, policy, pointer in product(
        choices, ("keyboard", "pad"), ("keep", "drop", "first"),
        ("none", "hover", "sea", "gap", "touch")
    ):
        first, middle, last = choices[layer]
        pressed = pointer in {"sea", "gap", "touch"}
        loses = pressed and policy != "keep"
        down = "-" if loses else middle
        after = first if loses and policy == "first" else down
        marker = middle if after == "-" else after
        next_row = {first: middle, middle: last, "-": "-"}[after]
        events = "pointerdown,mousedown," + ("blur," if loses else "") + "mouseup,click"
        schedule[layer, device, policy, pointer] = (
            middle, "na" if pointer == "touch" else down, after, marker,
            next_row, next_row, str(int(next_row != "-")), events if pressed else "-"
        )
    verify(measured, schedule)
    for (layer, _, policy, pointer), result in measured.items():
        group = "control" if pointer in {"none", "hover"} else policy
        success[group] = success.get(group, 0) + (result[5] == choices[layer][2])
    require(success == {"control": 24, "keep": 12, "drop": 0, "first": 0}, success)


def check_history():
    measured = table("history", "input carry pre_same sample shots after_release", 2)
    schedule = {}
    for source, carry in product(("W", "pad"), ("held", "released")):
        fresh = int(carry == "released")
        sample = "pressed" if source == "pad" else ("W" if fresh else "W*")
        schedule[source, carry] = "1", sample, str(fresh), str(fresh + 1)
    verify(measured, schedule)


class Page(HTMLParser):
    """Check the static envelope and catalogue without running the page."""

    def __init__(self):
        super().__init__()
        self.ids = set()
        self.keys = set()
        self.languages = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            require(a["id"] not in self.ids, "Duplicate ID " + a["id"])
            self.ids.add(a["id"])
        if "data-msg" in a:
            self.keys.add(a["data-msg"])
        if tag == "option" and a.get("lang"):
            require(a["lang"] == a["value"], "Incorrect language option")
            self.languages.append(a["lang"])
        if tag in ("script", "link", "iframe", "img", "audio", "video", "source"):
            require("src" not in a and a.get("href", "data:,") == "data:,", tag)


def check_page():
    html = read("index.html")
    page = Page()
    page.feed(html)
    page.close()
    require({"game", "bay", "letter", "choices", "gap", "factory", "trace", "notice",
             "locale", "localeReturn"} <= page.ids,
            "Missing structural element")
    found = re.search(r'<script id="words" type="application/json">(.*?)</script>', html, re.S)
    require(found is not None, "Missing message catalogue")
    books = json.loads(found[1])
    languages = ["en", "ko", "ja", "zh-Hant", "zh-Hans", "fr", "de", "pt-BR", "es"]
    require(set(books) == set(languages) and sorted(page.languages) == sorted(languages),
            "Language catalogue and picker must both cover all nine languages")
    english = books["en"]
    require(page.keys <= english.keys(), page.keys - english.keys())
    placeholders = re.compile(r"\{\w+\}")
    for language, messages in books.items():
        require(messages.keys() == english.keys(), f"Keys for {language}")
        for key, message in messages.items():
            require(isinstance(message, str) and message.strip(), f"Missing {language} {key}")
            require(sorted(placeholders.findall(message)) == sorted(placeholders.findall(english[key])),
                    f"Placeholders for {language} {key}")
            if language != "en" and key in {"title", "how", "tip1", "picture", "outside", "rules"}:
                require(message != english[key], f"Untranslated {language} {key}")
    require("default-src 'none'" in html and not re.search(r"https?://", html),
            "Unexpected page resource policy")
    require("window.render_game_to_text" in html and "window.advanceTime" in html, "Browser hooks")
    for name in ("plan.md", "README.md", "sources.md", "replay.mjs", "languages.mjs"):
        require(read(name).strip(), f"{name} is empty")


if __name__ == "__main__":
    check_keys()
    check_focus()
    check_history()
    check_page()
    print("Beacon Run OK. Checked 8 visits, 60 focus trials, 4 boundary histories and 9 languages.")
