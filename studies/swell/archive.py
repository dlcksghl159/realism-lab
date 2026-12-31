"""Read saved NOAA annual tables or acquire one explicitly chosen station."""
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from gzip import decompress
from hashlib import sha256
import json
from pathlib import Path
from http.client import HTTPException
from zlib import error as ZlibError
import urllib.request

ROOT = Path(__file__).resolve().parent
CACHE = ROOT.parents[1] / ".local" / "swell"
STATIONS = ("41002", "46002")
TABLES = {"swden": "w", "swdir": "d", "swr1": "j", "swdir2": "i", "swr2": "k"}
BASE = "https://www.ndbc.noaa.gov/"
DAYS = tuple((date(2023, 1, 1) + timedelta(i)).isoformat() for i in range(365))
# Exact WPM centre frequencies in 0.0001 Hz. Skip the separate 0.0200 noise bin.
CENTRES = (*range(325, 926, 50), *range(1000, 3501, 100), *range(3650, 4851, 200))
WIDTHS = (0.005,) * 13 + (0.010,) * 26 + (0.020,) * 7
DATA_HEADER = ("date", "density_times", "selected_utc", *TABLES)
SOURCE_HEADER = ("table", "retrieved_utc", "attempt", "source", "bytes", "sha256",
                 "payload_sha256", "status", "rows", "bad_stamp", "near_noon", "distinct_times")


def digest(data):
    return sha256(data).hexdigest()


def table_text(rows):
    return "".join("\t".join(map(str, row)) + "\n" for row in rows)


def pathname(station, ending):
    if station not in STATIONS:
        raise ValueError("Unknown station")
    return ROOT / f"{station}-{ending}.tsv"


def address(station, table):
    filename = f"{station}{TABLES[table]}2023.txt.gz"
    folder = f"data/historical/{table}/"
    return (BASE + folder + filename,
            BASE + "download_data.php?filename=" + filename + "&dir=" + folder)


def unpack(raw):
    data = decompress(raw) if raw[:2] == b"\x1f\x8b" else raw
    if not data.lstrip().startswith((b"#YY", b"YY")):
        raise ValueError("Response is not a historical text table")
    return data


def acquire(station, table):
    direct, history = address(station, table)
    for attempt, url in enumerate((direct, direct, history), 1):
        try:
            with urllib.request.urlopen(url, timeout=60) as response:
                raw = response.read()
            body = unpack(raw)
        except (OSError, EOFError, ValueError, HTTPException, ZlibError) as error:
            print(table, attempt, type(error).__name__, flush=True)
            continue
        return raw, [datetime.now(timezone.utc).date().isoformat(), attempt, url,
                     len(raw), digest(raw), digest(body)]
    return None, [datetime.now(timezone.utc).date().isoformat(), 3, history, 0, "-", "-"]


def read_cached(station, table, fetch):
    if station not in STATIONS:
        raise ValueError('Unknown station')
    folder = CACHE / station
    info, data = folder / (table + ".json"), folder / (table + ".raw")
    if fetch and not info.exists():
        folder.mkdir(exist_ok=True, parents=True)
        print("Acquiring", station, table, flush=True)
        raw, receipt = acquire(station, table)
        if raw is not None:
            data.write_bytes(raw)
        info.write_text(json.dumps(receipt) + "\n", encoding="ascii")
    receipt = json.loads(info.read_text(encoding="ascii"))
    if receipt[3] == 0:
        return receipt, None
    raw = data.read_bytes()
    payload = unpack(raw)
    if receipt[3:] != [len(raw), digest(raw), digest(payload)]:
        raise ValueError("Changed annual file " + table)
    return receipt, payload

def frequencies(header):
    tokens = header.split()
    if [h.lstrip("#").lower() for h in tokens[:5]] != ["yy", "mm", "dd", "hh", "mm"]:
        return None
    start = 6 if len(tokens) >= 6 and tokens[5].lower() == "sep_freq" else 5
    try:
        values = [Decimal(v) * 10000 for v in tokens[start:]]
    except InvalidOperation:
        return None
    if values and values[0] == 200:
        start += 1
        values = values[1:]
    return start if tuple(values) == CENTRES else None


def parse(data):
    groups = defaultdict(lambda: defaultdict(list))
    if data is None:
        return groups, ("download", 0, 0, 0, 0)
    header, _, body = data.decode("ascii", errors="replace").partition("\n")
    start = frequencies(header)
    if start is None:
        return groups, ("frequency", 0, 0, 0, 0)
    lines = bad = nearby = 0
    for line in body.splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        lines += 1
        fields = line.split()
        try:
            stamp = datetime(*map(int, fields[:5]))
            if len(fields) < 5 or stamp.year != 2023:
                raise ValueError
        except (TypeError, ValueError, OverflowError):
            bad += 1
            continue
        minute = stamp.hour * 60 + stamp.minute
        if abs(minute - 720) <= 45:
            nearby += 1
            value = " ".join(fields[start:]) if len(fields) == start + 46 else "!shape"
            groups[stamp.date().isoformat()][stamp.strftime("%H:%M")].append(value)
    unique = sum(map(len, groups.values()))
    return groups, ("ok", lines, bad, nearby, unique)


def nearest(times):
    return min(times, key=lambda t: (abs(int(t[:2])*60 + int(t[-2:]) - 720), t), default="-")


def extract(station, fetch=False):
    sources, rows = [SOURCE_HEADER], [DATA_HEADER]
    groups, status = {}, {}
    for table in TABLES:
        receipt, payload = read_cached(station, table, fetch)
        groups[table], summary = parse(payload)
        status[table] = summary[0]
        sources.append((table, *receipt, *summary))

    def cell(day, stamp, table):
        if status[table] != "ok":
            return "!" + status[table]
        if stamp == "-":
            return "!no_density_time"
        found = groups[table][day].get(stamp, [])
        if not found:
            return "!missing"
        return found[0] if len(found) == 1 else "!duplicate"

    for day in DAYS:
        times = sorted(t for t, values in groups["swden"][day].items() for _ in values)
        stamp = nearest(times)
        selected = [cell(day, stamp, table) for table in TABLES]
        rows.append((day, ",".join(times) or "-", stamp, *selected))
    return table_text(sources), table_text(rows)
