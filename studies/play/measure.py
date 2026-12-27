"""Display-code errors from native renders without registration, crop or fitting."""

from pathlib import Path
from hashlib import sha256
import numpy as np
from PIL import Image


def load(file):
    with Image.open(file) as im:
        assert im.size == (1280, 720) and im.mode in ("RGB", "RGBA")
        if im.mode == "RGBA":
            assert im.getchannel("A").getextrema() == (255, 255)
        return np.asarray(im.convert("RGB"), dtype=np.float64)


def digest(file):
    return sha256(Path(file).read_bytes()).hexdigest()


def error(reference, candidate):
    delta = candidate - reference
    h, w, c = delta.shape
    assert h % 16 == w % 16 == 0 and c == 3 and reference.shape == candidate.shape
    tile = delta.reshape(h // 16, 16, w // 16, 16, 3).mean((1, 3))
    luma = delta @ [0.2126, 0.7152, 0.0722]
    dx, dy = (np.diff(luma, axis=a) for a in [1, 0])
    total = np.abs(dx).sum() + np.abs(dy).sum()
    return dict(
        rgb=float(np.abs(delta).mean()),
        tile=float(np.abs(tile).mean()),
        edge=float(total / (dx.size + dy.size)),
        x=float(np.abs(dx).mean()),
        y=float(np.abs(dy).mean()),
        signed=list(delta.mean((0, 1))),
    )
