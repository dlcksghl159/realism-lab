"""Select a single 2024 site on request. No network access without --fetch."""
import argparse
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from http.client import HTTPException
import json
from pathlib import Path
import sys
import urllib.request
from zlib import error as ZlibError

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE.parent / "swell"))
from archive import (DATA_HEADER, SOURCE_HEADER, TABLES, digest, frequencies,  # noqa: E402
                     nearest, table_text, unpack)

SITES = ("51001", "42059")
DAYS = [(date(2024, 1, 1)+timedelta(i)).isoformat() for i in range(366)]


def filename(site, label):
    if site not in SITES:
        raise ValueError("Choose a station")
    return BASE / f"{site}-{label}.tsv"


def urls(site, table):
    assert site in SITES
    folder = f"data/historical/{table}/"
    f = site + TABLES[table] + "2024.txt.gz"
    root = "https://www.ndbc.noaa.gov/"
    return root+folder+f, root+"download_data.php?filename="+f+"&dir="+folder


def read_raw(site, table, fetch):
    direct, alternate = urls(site, table)
    folder = BASE.parents[1] / ".local" / "few-waves" / site
    data = folder / (table + ".raw")
    info = folder / (table + ".json")
    links = [direct, direct, alternate]
    if fetch and not info.exists():
        folder.mkdir(parents=True, exist_ok=True)
        for attempt, url in enumerate(links, 1):
            print(table, attempt, flush=True)
            stamp = datetime.now(timezone.utc).date().isoformat()
            try:
                with urllib.request.urlopen(url, timeout=60) as response:
                    raw = response.read()
                body = unpack(raw)
            except (OSError, EOFError, HTTPException, ZlibError, ValueError) as exc:
                print(type(exc).__name__, flush=True)
                continue
            row = [stamp, attempt, url, len(raw), digest(raw), digest(body)]
            data.write_bytes(raw)
            break
        else:
            row = [stamp, 3, alternate, 0, "-", "-"]
        info.write_bytes((json.dumps(row)+"\n").encode("ascii"))
    row = json.loads(info.read_bytes())
    assert row[2] == links[row[1]-1]
    if not row[3]:
        return row, None
    raw = data.read_bytes()
    body = unpack(raw)
    assert row[3:] == [len(raw), digest(raw), digest(body)]
    return row, body


def parse(body):
    groups = defaultdict(lambda: defaultdict(list))
    if body is None:
        return groups, ("download", 0, 0, 0, 0)
    head, _, rest = body.decode("ascii", errors="replace").partition("\n")
    start = frequencies(head)
    if not start:
        return groups, ("frequency", 0, 0, 0, 0)
    rows = bad = nearby = 0
    for line in rest.splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        rows += 1
        parts = line.split()
        try:
            dt = datetime(*map(int, parts[:5]))
            if len(parts) < 5 or dt.year != 2024:
                raise ValueError
        except (TypeError, OverflowError, ValueError):
            bad += 1
            continue
        if abs(dt.hour*60 + dt.minute - 720) <= 45:
            nearby += 1
            content = " ".join(parts[start:]) if len(parts) == start+46 else "!shape"
            groups[dt.date().isoformat()][dt.strftime("%H:%M")].append(content)
    return groups, ("ok", rows, bad, nearby, sum(map(len, groups.values())))


def extract(site, fetch):
    sources, picked = [SOURCE_HEADER], [DATA_HEADER]
    groups, status = {}, {}
    for table in TABLES:
        row, body = read_raw(site, table, fetch)
        groups[table], result = parse(body)
        sources.append((table, *row, *result))
        status[table] = result[0]

    def lookup(key):
        if status[key] != "ok":
            return "!" + status[key]
        if stamp == "-":
            return "!no_density_time"
        finds = groups[key][day].get(stamp, [])
        if not finds:
            return "!missing"
        return finds[0] if len(finds) == 1 else "!duplicate"

    for day in DAYS:
        times = sorted(t for t, records in groups["swden"][day].items() for _ in records)
        stamp = nearest(times)
        picked.append((day, ",".join(times) or "-", stamp, *map(lookup, TABLES)))
    return table_text(sources), table_text(picked)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", choices=SITES)
    parser.add_argument("--fetch", action="store_true", help="fetch missing annual inputs")
    parser.add_argument("--record", action="store_true", help="write first receipts once")
    args = parser.parse_args()
    sources, picked = extract(args.site, args.fetch)
    for label, body in [("sources", sources), ("extract", picked)]:
        path = filename(args.site, label)
        if args.record:
            with path.open("x", encoding="ascii", newline="\n") as f:
                f.write(body)
        elif label == "sources":
            # Another acquisition can be served a different gzip container or date.
            def key(s):
                return [(r[0], *r[6:]) for row in s.splitlines() if (r := row.split("\t"))]
            assert key(body) == key(path.read_text(encoding="ascii"))
        else:
            assert path.read_text(encoding="ascii") == body
        print(path.name, digest(body.encode("ascii")))


if __name__ == "__main__":
    main()
