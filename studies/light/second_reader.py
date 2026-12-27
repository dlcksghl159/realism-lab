"""Complete alternate OpenEXR decode and independent channel-first scoring. Keeps both ledgers."""

import os

os.environ["OPENBLAS_NUM_THREADS"] = "1"
import csv
import io
import json
import zipfile
import numpy as np
import OpenEXR

from data import OUT, RAW
from data import ROOMS, KINDS, DIRECTIONS, DIRECT, NAMES, verify
from check_sources import desc, library_weights
from replay import analyze

SECOND = OUT / "exr"


def read(payload):
    with OpenEXR.File(io.BytesIO(payload), separate_channels=True, num_threads=1) as f:
        x = np.stack([f.channels()[k].pixels.astype(np.float32) for k in "RGB"])
        compression = f.header()["compression"].name
    if not np.isfinite(x).all():
        raise ValueError("Nonfinite data")
    return x, compression


def write(name, rows):
    with (SECOND / name).open("w", encoding="utf8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        w.writeheader()
        w.writerows(rows)


def run():
    verify()
    os.environ["OPENCV_IO_ENABLE_OPENEXR"] = "1"
    import cv2

    cv2.setNumThreads(1)
    SECOND.mkdir(exist_ok=True)
    inputs = []
    pairs = []
    singles = []
    scores = []
    cases = []
    drift = []
    with zipfile.ZipFile(RAW) as z:
        for view, room in ROOMS.items():
            pictures = []
            probes = [[], []]
            for q in DIRECTIONS:
                row = dict(view=view, room=room, light=q)
                for j, kind in enumerate(KINDS):
                    path = (
                        f"{view}/probes/dir_{q}_{kind}256.exr" if j else f"{view}/dir_{q}_mip2.exr"
                    )
                    payload = z.read(path)
                    a, codec = read(payload)
                    # The source comparison is recorded before any clamping or block averaging.
                    old = cv2.imdecode(
                        np.frombuffer(payload, np.uint8), cv2.IMREAD_UNCHANGED
                    ).transpose(2, 0, 1)[::-1]
                    if a.shape != old.shape or not np.isfinite(old).all():
                        raise ValueError("Different formats")
                    delta = np.abs(a - old)
                    row[kind + "_negative"] = int((a < 0).sum())
                    drift.append(
                        dict(
                            view=view,
                            light=q,
                            kind=kind,
                            compression=codec,
                            total=a.size,
                            different=int(np.count_nonzero(delta)),
                            mean_abs=float(delta.mean(dtype=np.float64)),
                            max_abs=float(delta.max()),
                            changed_sign=int(np.count_nonzero((a < 0) != (old < 0))),
                        )
                    )
                    a[a < 0] = 0
                    if j:
                        probes[j - 1].append(desc(a))
                    else:
                        pictures.append(
                            a[:, :576]
                            .reshape(3, 96, 6, 250, 6)
                            .sum(axis=(2, 4), dtype="float64")
                            .reshape(3, -1)
                            / 36.0
                        )
                    del old, delta, a
                inputs.append(row)
            pictures = np.stack(pictures)
            gray, chrome = (np.maximum(0.0, 2.0 - 2.0 * (v @ v.T)) for v in map(np.stack, probes))
            for q in DIRECTIONS:
                for j in range(q):
                    pairs.append(
                        dict(
                            view=view,
                            i=q,
                            j=j,
                            gray_sq=float(gray[q, j]),
                            chrome_sq=float(chrome[q, j]),
                        )
                    )
                states = [k for k in range(25) if k != q and k not in DIRECT]
                mix = library_weights(q, states, gray, chrome)
                ref = pictures[q]
                keep = np.argsort(-ref.sum(axis=0), kind="stable")[:240]
                candidates = pictures[states]
                scale = candidates.mean(axis=(1, 2)).mean()
                base = scale * 0.05
                predictions = (mix @ candidates.reshape(len(states), -1)).reshape(6, 3, -1)
                err = np.abs(np.log((base + predictions) / (base + ref))) / np.log(2.0)
                for j, method in enumerate(NAMES):
                    raw = [(k, w) for k, w in zip(states, mix[j]) if w > 0]

                    def key(pair):
                        k = pair[0]
                        return (
                            gray[q, k]
                            if method == "gray"
                            else chrome[q, k]
                            if method == "chrome"
                            else (gray[q, k] + chrome[q, k]) * 0.5
                        )

                    order = sorted(raw, key=key)
                    scores.append(
                        dict(
                            view=view,
                            target=q,
                            method=method,
                            picks=" ".join(str(k) for k, w in order),
                            weights=" ".join(format(w, ".15g") for k, w in order),
                            log=float(err[j].mean()),
                            linear=float(np.abs(predictions[j] - ref).mean() / scale),
                            bright=float(err[j][:, keep].mean()),
                        )
                    )
                errors = np.abs(np.log((base + candidates) / (base + ref))).mean(
                    axis=(1, 2)
                ) / np.log(2.0)
                for k, value in zip(states, errors):
                    singles.append(dict(view=view, target=q, other=k, log=float(value)))
                best = int(errors.argmin())
                cases.append(
                    dict(
                        view=view,
                        target=q,
                        split="direct" if q in DIRECT else "bounce",
                        mean_train=float(scale),
                        oracle=states[best],
                        oracle_log=float(errors[best]),
                    )
                )
            print(view, "decoded twice", flush=True)
    for file, rows in [
        ("inputs.csv", inputs),
        ("cases.csv", cases),
        ("scores.csv", scores),
        ("singles.csv", singles),
        ("probe_pairs.csv", pairs),
        ("differences.csv", drift),
    ]:
        write(file, rows)
    result, views = analyze(SECOND)
    (SECOND / "summary.json").write_bytes((json.dumps(result, indent=2) + "\n").encode())
    write("views.csv", views)
    print("OpenEXR", OpenEXR.__version__, result["bounce"]["effects"], flush=True)


if __name__ == "__main__":
    run()
