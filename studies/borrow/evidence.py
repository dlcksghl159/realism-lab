"""Mask identical displays together within each request. Retain the random order."""
import argparse
import secrets
from packets import BASE, OUT, put, read, selected, table
from readings import checked_key


def displays(key):
    pages = selected()
    pool = {}
    for lang, qs in key["presentations"].items():
        for card, q in zip(table(f"cards/{lang}.tsv"), qs, strict=True):
            req = card["id"]
            assert req == q["id"]
            cell = q["separating"]
            if cell:
                target = [card[cell[0]], card[cell[1]]]
            else:
                target = ["On pressing confirm", "Did the confirmation sound play?"]
            for arm in ("p", "q"):
                group = f"{lang}-{arm}"
                s = pages[group].get(req)
                if not s:
                    continue
                index = (lang, req, s["display"])
                if index not in pool:
                    pool[index] = {
                        "request": card["request"], "observation": target,
                        "excerpt": s["display"], "entries": []}
                pool[index]["entries"].append([group, req])
    return list(pool.values())


def arrange(key, local=False):
    items = displays(key)
    if local:
        order = [{"id": secrets.token_hex(4), "entries": x["entries"]} for x in items]
        secrets.SystemRandom().shuffle(order)
    else:
        order = read("outcomes/order.json")
    assert len(items) == len(order) == len({x["id"] for x in order})
    left = items.copy()
    packet = []
    for index in order:
        row, = [x for x in left if x["entries"] == index["entries"]]
        left.remove(row)
        packet.append({"id": index["id"], **{k: row[k] for k in
                                            ("request", "observation", "excerpt")}})
    assert not left
    return order, packet


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--local", action="store_true", help="prepare the first masked reading")
    args = cli.parse_args()
    order, packet = arrange(checked_key(OUT.parent / "cardmap" if args.local
                                         else BASE / "outcomes"), args.local)
    put("order", order)
    put("evidence", packet)
    print(len(packet), "distinct excerpts by request")
