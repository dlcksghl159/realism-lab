"""Search proposed 3D game tests in the installed field notes. Never visits a URL."""

import argparse
import json
from pathlib import Path
import sys
import unicodedata

INDEX = Path(__file__).resolve().parents[1] / "references" / "field-notes.jsonl"
SITE = "https://dlcksghl159.github.io/realism-lab/"
ALIASES = {
    "Jeosesang Developer": "저세상개발자",
    "Goldmetal": "골드메탈",
    "Unity Korea": "유니티 코리아",
    "Unreal Engine KR": "언리얼 엔진",
}
SCOPES = {
    "krclip": "Caption segment",
    "clip": "Caption segment",
    "talk": "Talk overview",
    "abstract": "Abstract excerpt",
    "article": "Article excerpt",
    "guide": "Technical guide",
    "paper": "Paper excerpt",
    "report": "Studio or player report",
    "book": "Book excerpt",
}


def fold(value):
    decomposed = unicodedata.normalize("NFKD", value.lower())
    return "".join(
        char if char.isalnum() else " "
        for char in decomposed
        if not unicodedata.category(char).startswith("M")
    )


def read_notes(path=INDEX):
    with path.open(encoding="utf8") as source:
        return [json.loads(line) for line in source if line.strip()]


def find(rows, query="", topic=None, scope=None, lang=None):
    """All search words must occur. Prefer IDs, titles and source names to body matches."""
    words = fold(query).split()
    found = []
    for row in rows:
        if (
            (topic and row["topic"] != topic)
            or (lang and row["lang"] != lang)
            or (scope and row["scope"] != scope)
        ):
            continue
        source = row["source"]
        title = fold(row["tag"] + " " + source + " " + ALIASES.get(source, ""))
        body = fold(" ".join(row.get(k, "") for k in ("topic", "guide", "en", "keywords")))
        if words == [row["id"]]:
            score = 1000
        elif all(word in title or word in body or word == row["id"] for word in words):
            score = sum(word in title for word in words)
        else:
            continue
        found.append((score, row))
    return [row for _, row in sorted(found, key=lambda item: -item[0])]


def main(argv=None):
    rows = read_notes()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("words", nargs="*", help="ID, search words or a creator name")
    for field in ("topic", "lang", "scope"):
        parser.add_argument("--" + field, choices=sorted({row[field] for row in rows}))
    parser.add_argument("--limit", type=int, default=4, help="Maximum notes to print (default 4)")
    parser.add_argument("--json", action="store_true", help="Emit a JSON array")
    args = parser.parse_args(argv)
    if args.limit < 1:
        parser.error("--limit must be positive")
    matches = find(rows, " ".join(args.words), args.topic, args.scope, args.lang)
    shown = matches[: args.limit]
    if args.json:
        print(json.dumps(shown, ensure_ascii=False, indent=2))
        return
    print(f"{len(shown)} of {len(matches)} matches. These are proposed tests.")
    for item in shown:
        print(f"\n{item['id']} · {item['tag']} · {item['topic']}")
        print(item["en"])
        print(f"{item['source']} · {SCOPES[item['scope']]} · {item['lang'].upper()}")
        print(item["href"])
        print(f"Guide  references/{item['guide']}.md")
        print(f"Related example  {SITE}{item['related']}")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf8")
    main()
