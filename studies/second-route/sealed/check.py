"""Validate the sealed collection offline without printing case contents."""

import re
from pathlib import Path
from unicodedata import category, normalize
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
EDITIONS = "en ko ja zh-Hant zh-Hans fr de pt-BR es".split()
IDS = [f"N{n:02d}" for n in range(1, 28)]
PRIVATE = re.compile(r"@|https?://|www\.|(?:\d{1,3}\.){3}\d{1,3}\b|[A-Za-z]:[\\/]", re.I)
SCRIPTS = {
    "ko": r"[가-힣]",
    "ja": r"[ぁ-んァ-ヶ]",
    "zh-Hant": r"[\u4e00-\u9fff]",
    "zh-Hans": r"[\u4e00-\u9fff]",
}


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def read(name):
    path = HERE / name
    require(path.is_file() and not path.is_symlink(), f"Missing or linked file {name}")
    data = path.read_text(encoding="utf-8")
    require(data.strip() and data == normalize("NFC", data), f"Check Unicode in {name}")
    require(all(c in "\t\n" or not category(c).startswith("C") for c in data),
            f"Unexpected control character in {name}")
    return data


def table(name, header):
    lines = read(name).splitlines()
    require(lines[0].split("\t") == header.split(), f"Wrong header in {name}")
    require(len(lines) == len(IDS) + 1, f"Wrong row count in {name}")
    rows = []
    for number, (line, key) in enumerate(zip(lines[1:], IDS), 2):
        cells = line.split("\t")
        require(len(cells) == len(header.split()) and cells[0] == key,
                f"Wrong columns or order in {name} line {number}")
        for cell in cells:
            require(cell and cell == cell.strip() and cell[0] not in "=+-@",
                    f"Unsafe or empty field in {name} line {number}")
        rows.append(cells)
    for field, col in zip(header.split(), zip(*rows)):
        if field != "edition":
            require(len(set(col)) == len(IDS), f"Duplicated value in {name}")
    return rows


def main():
    read("selection.md")
    reading = read("reading.md")
    inputs = table("inputs.tsv", "id edition request")
    goals = table("goals.tsv", "id decision control outcome url evidence")
    citations = re.findall(r"^\- \[(N\d\d) · [^\]]+\]\((https://[^)\s]+)\)", reading, re.M)
    require(citations == [(r[0], r[4]) for r in goals], "Check citation order and links")
    for i, (entry, ledger) in enumerate(zip(inputs, goals)):
        key, edition, request = entry
        _, decision, control, outcome, url, evidence = ledger
        require(edition == EDITIONS[i // 3], f"Check edition for {key}")
        require(15 <= len(request) <= 300 and re.search(SCRIPTS.get(edition, "[A-Za-z]"), request),
                f"Check request length or writing system for {key}")
        fields = [request, decision, control, outcome, evidence]
        require(len(set(fields)) == len(fields) and not any(map(PRIVATE.search, fields)),
                f"Repeated text or possible identifying details in {key}")
        source = urlsplit(url)
        require(source.scheme == "https" and source.path and not source.username
                and re.fullmatch(r"[a-z0-9.-]+\.[a-z]{2,}", source.netloc)
                and not re.search(r"\s|[<>'\"]|%(?![0-9A-Fa-f]{2})", url),
                f"Check public link for {key}")
    print(f"OK. {len(inputs)} requests, {len(EDITIONS)} editions, {len(citations)} linked records.")


if __name__ == "__main__":
    main()
