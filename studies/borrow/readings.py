"""Derive the two readings for a committed observation without exposing the other three."""
import argparse
import json
from hashlib import sha256
from packets import BASE, CELLS, OUT, SLOTS, put, table


def checked_key(path):
    data = (path / "key.json").read_bytes()
    salt = bytes.fromhex((path / "salt.hex").read_text(encoding="ascii"))
    lock = (BASE / "cards" / "lock.md").read_text(encoding="utf8")
    if len(salt) != 32 or "| Salt and key | "+sha256(salt+data).hexdigest()+" |" not in lock:
        raise ValueError("Key differs from frozen record")
    return json.loads(data)


def readings(key):
    for name, group in SLOTS.items():
        questions = key["presentations"][group[:2]]
        cells = table(f"choices/{name}.tsv")
        out = []
        for q, row in zip(questions, cells, strict=True):
            if q["id"] != row["id"] or row["cell"] not in CELLS:
                raise ValueError("Missing or invalid choice")
            a, b = q["cells"][row["cell"]]
            if not (a in (0, 1) and b in (0, 1)):
                raise ValueError("Expected binary observations")
            out.append({**row, "M": ["no", "yes"][a], "N": ["no", "yes"][b]})
        put(name+"-bits", out)
        print(name, len(out), "pairs")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--local", action="store_true", help="read before publication")
    args = cli.parse_args()
    readings(checked_key(OUT.parent / "cardmap" if args.local else BASE / "outcomes"))
