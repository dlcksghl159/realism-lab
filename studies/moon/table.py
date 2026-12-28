"""Assemble the tabletop and cache visibility at static probes."""

import argparse
import numpy as np
from PIL import Image

from vault import BOARD, BAKE, WORK, archive, meshes, flatten
from foundry import Forge, X, Y, Z, norm
from desk import auditorium
from makers import main
from instruments import desk_tools, lamp
from watchers import sentries


def build():
    s = Forge()
    auditorium(s)
    main(s)
    desk_tools(s)
    with s.component("Lantern", [51.72, 0.3, 16.0]):
        lamp(s, Y * 0.0, 6.82, 2.26)
    sentries(s)
    return s


def bake(s, samples, label="stage"):
    model = meshes(s)
    if not samples:
        data = {k: np.ones((len(v), 4), "f") for k, (v, t) in model.items()}
    else:
        from roomlight import shade

        data = shade(model, samples, label == "stage")
    archive(label, s, model, data)


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("--samples", type=int, default=24)
    a.add_argument("--globe", action="store_true")
    cfg = a.parse_args()
    if cfg.globe:
        from orrery import build as globe

        bake(globe(), cfg.samples, "globe")
    else:
        bake(build(), cfg.samples)
