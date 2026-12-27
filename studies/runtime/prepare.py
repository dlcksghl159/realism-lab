"""Prepare unnormalized half-float box means and a CPU check for the GPU experiment."""

from pathlib import Path
import json
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "studies" / "sweep"))
from run import maps, np, spec, unit, reduce_box

OUT = ROOT / ".local" / "runtime"
ASSET = "Fabric021"
PROBES = ((0, 0), (7, 11), (22, 9), (34, 17), (60, 29), (15, 63))


def prepare():
    OUT.mkdir(parents=True, exist_ok=True)
    rec = json.loads((ROOT / "studies" / "sweep" / "inputs.json").read_bytes())[ASSET]
    n, r = maps(ASSET, rec)
    samples = np.dstack((n, r))
    levels = {}
    bundle = dict(asset=ASSET, sha256=rec["sha256"], levels={}, probes=[])
    for block in (2, 4, 8, 16):
        mean = reduce_box(samples, block).astype("<f2")
        filename = f"{block}.rgba16f"
        mean.tofile(OUT / filename)
        h, w = mean.shape[:2]
        bundle["levels"][block] = dict(width=w, height=h)
        levels[block] = mean.astype(np.float32)
    for block in (4, 16):
        for u, v in PROBES:
            p = levels[block][v, u]
            sub = levels[block // 2][2 * v : 2 * v + 2, 2 * u : 2 * u + 2]
            k2 = (
                min(1.0, float(p[3]) ** 4 + 2 * (1 - min(1.0, float(np.linalg.norm(p[:3])))))
                ** 0.25
            )
            for light in (-65, -45, -25):

                def shade(normals, roughness):
                    return spec(unit(normals), roughness, 45, light, 0)

                bundle["probes"].append(
                    dict(
                        block=block,
                        x=u,
                        y=v,
                        angle=light,
                        mean=float(shade(p[:3], p[3])),
                        variance=float(shade(p[:3], k2)),
                        four=float(shade(sub[:, :, :3], sub[:, :, 3]).mean()),
                    )
                )
    (OUT / "input.json").write_text(json.dumps(bundle, indent=2) + "\n", encoding="utf8")
    print(ASSET, "prepared for GPU evaluation. Probes:", len(bundle["probes"]) * 3)


if __name__ == "__main__":
    prepare()
