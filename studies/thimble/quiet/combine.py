"""Collect the three edit passes, without repeating unchanged rows."""
import argparse
import csv
import io
from pathlib import Path
from compare import FIELD, FILE, EDITIONS, TAKES

HERE = Path(__file__).resolve().parent


def combine(folder):
    frames, films = {}, {}
    for edition in EDITIONS:
        for suffix, table, fields in [(".tsv", frames, FIELD), ("-films.tsv", films, FILE)]:
            with (folder / (edition + suffix)).open(encoding="utf-8", newline="") as source:
                reader = csv.DictReader(source, delimiter="\t")
                if reader.fieldnames != fields:
                    raise ValueError((folder, edition, "wrong columns"))
                for row in reader:
                    if row["edition"] != edition or row["take"] not in set(TAKES):
                        raise ValueError((edition, row["take"]))
                    key = (edition, row["take"])
                    if suffix == ".tsv":
                        key += (int(row["t"]),)
                    if key in table:
                        raise ValueError(("duplicate", key))
                    table[key] = row
    movie_keys = [(e, k) for e in EDITIONS for k in TAKES]
    frame_keys = [(*key, t) for key in movie_keys for t in range(168)]
    if set(frames) != set(frame_keys) or set(films) != set(movie_keys):
        raise ValueError((folder, "missing or extra rows"))
    return [films[k] for k in movie_keys], [frames[k] for k in frame_keys]


def write(path, fields, data, verify):
    buffer = io.StringIO()
    writer = csv.DictWriter(buffer, fields, delimiter="\t", lineterminator="\n")
    writer.writeheader()
    writer.writerows(data)
    text = buffer.getvalue()
    if verify:
        if text != path.read_text("utf-8"):
            raise ValueError(("receipt changed", path))
    else:
        with path.open("x", newline="", encoding="utf-8") as output:
            output.write(text)
    print(path.name, len(data))


def save(args):
    first = combine(args.first)
    splice = combine(args.splice)
    final = combine(args.final)
    for before, after in zip(splice[1], final[1], strict=True):
        if not 137 <= int(before["t"]) <= 139 and before != after:
            raise ValueError(("changed outside short splice", before["edition"], before["take"], before["t"]))
    dest = args.out or HERE
    if args.out:
        dest.mkdir(parents=True, exist_ok=True)
    for prefix, (films, frames) in (("", first), ("splice-", splice), ("cut-", final)):
        if prefix == "splice-":
            frames = [r for r in frames if 137 <= int(r["t"]) <= 139]
        write(dest / (prefix + "movies.tsv"), FILE, films, not args.out)
        write(dest / (prefix + "frames.tsv"), FIELD, frames, not args.out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ["first", "splice", "final"]:
        parser.add_argument(name, type=Path, help="Tables produced by compare.py")
    parser.add_argument("--out", type=Path, help="Write to a new folder instead of checking here")
    save(parser.parse_args())
