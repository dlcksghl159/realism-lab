"""Recompute software, hardware and figure from the saved original rasters."""

from statistics import mean
from compare import ROOT, INDEX, UNIQUE, geometry, images, tab, matrix
from hardware import matrix as gpu_matrix, LABELS
from chart import chart


def require(test, description):
    if not test:
        raise ValueError(description)


def main():
    require(len(INDEX) == 5 and len(UNIQUE) == 2, "builds")
    for digest in UNIQUE:
        raw = images(digest)
        for art in ("white", "pair"):
            for d in (1, 2, 3):
                masks = [
                    raw[f"{art}-{d}-{mode}"][3::4]
                    for mode in ["raw", "premul", "repair"]
                ]
                require(masks[0] == masks[1] == masks[2], "inconsistent alpha")
                require(len(masks[0]) == (16 * d) ** 2, "size")
                require(
                    all(
                        raw[f"{art}-{d}-{k}"][3] == 0
                        for k in ("raw", "repair", "premul")
                    ),
                    "border padding",
                )
    for s in (1, 2, 3):
        for i in range(4):
            total = geometry(s, 0, i)[2]
            require(abs(total - 61.75 * s * s) < 1e-7, "area at normal incidence")
    cpu = list(matrix())
    gpu = list(gpu_matrix())
    require(len(cpu) == 1728 and len(gpu) == 1080, "case count")
    require(tab(cpu) == (ROOT / "software.tsv").read_text("utf8"), "CPU results")
    require(
        tab(gpu, LABELS) == (ROOT / "hardware.tsv").read_text("utf8"), "GPU results"
    )
    require(chart() == (ROOT / "pixels.svg").read_text("utf8"), "sample diagram")
    single = [v for v in gpu if v[11] == 1]
    require(
        sum(v[13] for v in single) == 6 and max(v[12] for v in single) == 2,
        "sampling differences",
    )
    for k, peak, count in [
        ("raw", 48, 103),
        ("repair", 0, 0),
        ("premul", 0, 0),
        ("twice", 64, 108),
    ]:
        samples = [v for v in single if v[1] == "white" and v[6] == k]
        require(len(samples) == 108 and max(v[8] for v in samples) == peak, k)
        require(sum(v[8] > 1 for v in samples) == count, k)
        require(round(mean(v[7] for v in samples), 3) == 11.509, "opacity")
    first = [v for v in gpu if v[1] == "white" and v[6] == "premul" and v[11] == 1]
    grid = [v for v in gpu if v[1] == "white" and v[6] == "premul" and v[11] == 4]
    require(
        len(first) == len(grid) == 108
        and all(s[:7] == g[:7] for s, g in zip(first, grid)),
        "unpaired",
    )
    require(sum(g[7] > s[7] for s, g in zip(first, grid)) == 62, "additional smoothing")
    for s, t, d in (
        (1, 74, [18.37, 30.81, 34.89, 2.06]),
        (3, 0, [21.89, 8.33, 3.59, 5.23]),
    ):
        values = [
            mean(v[7] for v in batch if v[2] == s and v[3] == t and v[5] == density)
            for density, batch in [(1, first), (2, first), (3, first), (3, grid)]
        ]
        require([round(v, 2) for v in values] == d, values)
    print(
        "Five engine builds, 1,728 CPU transfers, 1,080 WebGL captures and pixel diagram checked."
    )


if __name__ == "__main__":
    main()
