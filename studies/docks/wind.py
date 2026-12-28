"""Generate periodic wind ripples and a direction-only reflection for the small preset."""

import cv2
import numpy as np

from kit import ART


def spectrum(size=512):
    # A real spatial seed gives conjugate symmetry. k is angular frequency
    # in radians per metre. Save *slopes*. Reconstruct normals after filtering.
    rng = np.random.default_rng(18321)
    n = rng.standard_normal((size, size))
    dx = np.fft.fftfreq(size, 18.0 / size) * 2 * np.pi
    x, z = np.meshgrid(dx, dx)
    k2 = np.maximum(x * x + z * z, 1.0e-7)
    wind = 0.18 + 0.82 * ((0.926 * x + 0.378 * z) ** 2 / k2)
    density = wind * np.exp(-21.0 / k2 - k2 * 0.0011) / (k2 * k2)
    wave = np.fft.fft2(n) * np.sqrt(density)
    a, b = (np.fft.ifft2(1j * wave * q).real for q in (x, z))
    h = np.fft.ifft2(wave).real
    slopes = np.stack((a / a.std(), b / a.std(), h / h.std()), axis=-1)
    texture = np.rint(np.clip(slopes / 7.0 + 0.5, 0, 1) * 255).astype(np.uint8)
    ART.mkdir(exist_ok=True, parents=True)
    assert cv2.imwrite(
        str(ART / "wind.png"), texture[:, :, ::-1], [cv2.IMWRITE_PNG_COMPRESSION, 9]
    )
    print("Wind texture", size, size, "clipped", np.mean(abs(slopes) > 3.5))


if __name__ == "__main__":
    spectrum()


def direction_light():
    from basin import webp
    from ridge import terrain, rings

    width, height = 2048, 256
    # Observe the real height field from mid-basin at the water line. For each
    # elevation, use the closest uphill crossing of that angular ray.
    d, y, t = rings(terrain(), "log", width, 768)
    alpha = np.maximum.accumulate(np.arctan2(y + 1.1, d), axis=0)
    sky = (np.arange(height) + 0.5) * 0.65 / height
    v = np.column_stack([np.searchsorted(col, sky) for col in alpha.T])
    image = cv2.imread(str(ART / "crags.webp"), 1)[:, :, ::-1]
    out = (
        cv2.remap(
            image,
            np.broadcast_to((np.arange(width, dtype="f") * 2)[None, :], v.shape),
            np.minimum(v, 767).astype("f"),
            cv2.INTER_LINEAR,
        )
        / 255.0
    )
    out[v > 768] = [0.75, 0.85, 0.89]
    webp(ART / "shore.webp", out, 89)


if __name__ == "__main__":
    direction_light()
