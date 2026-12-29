"""Flatten the Blender streams for the glTF writer."""

from pathlib import Path

import json
import numpy as np

BASE = Path(__file__).resolve().parents[2] / ".local/tea/play"


def main():
    meta = json.loads((BASE / "service.json").read_bytes())
    with (
        np.load(BASE / "service.npz") as source,
        np.load(BASE / "lighting.npz") as lights,
        (BASE / "glaze.bin").open("wb") as out,
    ):
        for i, part in enumerate(meta["parts"]):
            for key, dtype, shape in (
                ("v", "<f4", (part["vertices"], 8)),
                ("t", "<u4", (part["triangles"], 3)),
            ):
                data = source[f"{key}{i}"]
                if data.shape != shape:
                    raise ValueError((key, part))
                out.write(data.astype(dtype).tobytes())
            ao = lights[f"s{i}"][:, 0].copy()
            assert len(ao) == part["vertices"] and ao.dtype == np.uint8
            out.write(ao.tobytes())


if __name__ == "__main__":
    main()
