"""Distinguish disappearing warnings from bright extras at each test view."""

from gzip import decompress
from itertools import product
from pathlib import Path
import json
import sys

HERE = Path(__file__).resolve().parent
SHAPES = ((512,344), (544,360), (301,543))
MODES = ("coarse","fine","split","direct")


def metric(rows, modes):
    result = {
        "checked": sum(r["n"] for r in rows),
        "lit": sum(r["positive"] for r in rows),
        "empty": sum(r["positive"] == 0 for r in rows),
    }
    for mode in modes:
        results = [r[mode] for r in rows]
        delta = [len(r["misses"]) + len(r["extra"]) for r in results]
        maximum = max(delta)
        top = rows[delta.index(maximum)]
        tri = [r["tri"] for r in results]
        result[mode] = dict(
            cases=len(rows),
            affected=sum(d > 0 for d in delta),
            misses=sum(len(r["misses"]) for r in results),
            extra=sum(len(r["extra"]) for r in results),
            inside=sum(len(r["inside"]) for r in results),
            insideMiss=sum(len(set(r["inside"]) & set(r["misses"])) for r in results),
            triangles=[min(tri),sum(tri),max(tri)],
            worst=maximum,
            example=[top["w"],top["who"],top["yaw"]] if maximum else None
        )
    return result


def score(rows, modes=MODES, first=5):
    verify = set(product(SHAPES, ("West", "East"), range(first,360,20)))
    cover = {}
    for row in rows:
        w,h = row["w"],row["h"]
        verify.remove(((w,h),row["who"],row["yaw"]))
        n = row["n"]
        assert cover.setdefault(w,n) == n
        assert n > 0 and 0 <= row["positive"] <= n <= w*h
        for k in modes:
            q = row[k]
            assert isinstance(q['tri'], int) and q['tri'] < 300
            assert q["tri"] == {"coarse":12,"fine":48,"direct":2}.get(k,q["tri"]) > 0
            for name in ("misses","extra","inside"):
                assert q[name] == sorted(set(q[name]))
                assert all(i in range(w*h) for i in q[name])
            assert not set(q["misses"]) & set(q["extra"])
            assert set(q["inside"]) <= set(q["misses"] + q["extra"])
            assert len(q["misses"]) <= row["positive"]
            assert len(q["extra"]) <= n-row["positive"]
    assert not verify
    out = {str(w):metric([r for r in rows if r["w"] == w], modes) for w,_ in SHAPES}
    out["all"] = metric(rows, modes)
    return out


if __name__=="__main__":
    raw=json.loads(decompress((HERE/"cone-runs.json.gz").read_bytes()))
    stats=score(raw.pop("rows"))
    data=(json.dumps({**raw,"views":stats},indent=2)+"\n").encode()
    path=HERE/"cone.json"
    if "--write" in sys.argv:
        path.write_bytes(data)
    assert data == path.read_bytes()
    print(stats["all"])
