"""Turn the game's slope and variation channels into portable normal and roughness maps."""

from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[2]
dest = root / ".local/court/kit"
dest.mkdir(parents=True, exist_ok=True)


def save(key, suffix, values):
    a = np.clip(np.rint(values * 255), 0, 255).astype("u1")
    Image.fromarray(a).save(dest / (key + "-" + suffix + ".png"), compress_level=9)


def surface(key, size, strength, spread):
    data = Image.open(root / ("docs/court/gear/" + key + ".webp")).convert("RGB")
    values = np.array(data.resize((size, size), Image.Resampling.LANCZOS), float) / 255.0
    slope = (values[:, :, :2] - 0.5) * strength
    # Mikk tangents use the glTF UV convention in the receiving shader.
    normals = np.dstack([slope, np.ones((size, size))])
    normals = normals / np.linalg.norm(normals, axis=2, keepdims=True)
    save(key, "normal", normals * 0.5 + 0.5)
    rough = np.full_like(normals, 1.0)
    rough[:, :, 1] = 0.75 + (values[:, :, 2] - 0.46) * spread
    save(key, "finish", rough)


if __name__ == "__main__":
    for spec in [("iron", 1024, 0.64, 1.1), ("silk", 512, 0.92, 0.47), ("leather", 512, 0.64, 0.6)]:
        surface(*spec)
    print("Three pairs of portable maps")
