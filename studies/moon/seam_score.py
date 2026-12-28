"""Keep the first headings and a fresh angular sweep separate."""

from gzip import decompress
from pathlib import Path
import json
import sys
from cone_score import score

HERE = Path(__file__).resolve().parent


def reduce_pass(records, original=None):
    if original is not None:
        for r in records:
            key = (r["w"], r["who"], r["yaw"])
            for k in ("n", "h", "direct", "split", "positive"):
                assert original[key][k] == r[k]
    return score(records, ("split", "joined", "direct"), 5 if original else 15)


def both(raw,control):
    assert (raw["engine"],raw["version"],raw["gpu"]) == (
        control["engine"],control["version"],control["gpu"]
    )
    reference={(r["w"],r["who"],r["yaw"]):r for r in control["rows"]}
    rows=raw["rows"]
    assert len(rows)==216
    known=reduce_pass([r for r in rows if r["yaw"]%20==5],reference)
    fresh=reduce_pass([r for r in rows if r["yaw"]%20==15])
    return dict(known=known, fresh=fresh)


if __name__=="__main__":
    def read(name):
        return json.loads(decompress((HERE / (name+"-runs.json.gz")).read_bytes()))
    out=both(read("seam"),read("cone"))
    out["backends"]={}
    for engine in ("chromium","firefox","webkit"):
        raw=read("seam-"+engine)
        assert raw["engine"]==engine and not raw["gpu"] and len(raw["rows"]) ==216
        part={i:score([r for r in raw["rows"] if r["yaw"]%20 == i],
                      ("split","joined","direct"),i)["all"] for i in (5,15)}
        out["backends"][engine]=dict(version=raw["version"],known=part[5],fresh=part[15])
    binary=(json.dumps(out,indent=2)+"\n").encode()
    file=HERE/"seam.json"
    if "--write" in sys.argv:
        file.write_bytes(binary)
    assert file.read_bytes()==binary
    print(out["known"]["all"])
    print(out["fresh"]["all"])
