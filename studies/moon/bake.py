"""Export the same 3.2 second movement with different key rates and node layouts."""

import json
from subprocess import run
from bench import HERE, WORK
from hero import make
from interchange import export, meshes


def skeleton(s):
    return dict(pivots=s.pivots, legs=s.sockets["legs"])


def samples(model, action, args=()):
    WORK.mkdir(exist_ok=True, parents=True)
    run(
        ["node", str(HERE / action), *args],
        input=json.dumps(skeleton(model)).encode(),
        cwd=HERE,
        check=True,
    )


def main():
    s = make(0)
    records = WORK / "tracksets"
    records.mkdir(exist_ok=True, parents=True)
    samples(s, "tracks.mjs", [str(records)])
    m = meshes(s)
    for path in sorted(records.glob("*.json")):
        data = json.loads(path.read_bytes())
        layout = data["layout"]
        opts = dict(parents=data["parents"], model=m)
        base = WORK / ("Static" + layout + ".glb")
        if path.stem == layout + "30":
            export(s, base, **opts)
        export(s, WORK / (path.stem + ".glb"), **opts, animation=[data["clip"]])


if __name__ == "__main__":
    main()
