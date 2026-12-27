"""Explicit sidecar contracts shared by capture and timing review."""

from __future__ import annotations

import json
import math
from pathlib import Path

IMAGE_KEYS = ("scene", "camera", "exposure", "lights", "engine", "width", "height")
TIME_KEYS = ("scene", "camera", "engine", "device", "width", "height", "sync")
LABELS = {"mode", "label"}
RESERVED = {"width", "height", "scene"}


def strict_json(path: Path):
    if path.stat().st_size > 1024 * 1024:
        raise ValueError("metadata exceeds 1 MiB")

    def unique(items):
        out = {}
        for k, v in items:
            if k in out or "." in k or not k.strip():
                raise ValueError("metadata keys must be unique and cannot be empty or contain dots")
            out[k] = v
        return out

    def finite(v):
        if isinstance(v, float) and not math.isfinite(v):
            raise ValueError("nonfinite number in controls")
        if isinstance(v, (list, dict)):
            for item in v.values() if isinstance(v, dict) else v:
                finite(item)

    body = json.loads(path.read_text(encoding="utf-8-sig"), object_pairs_hook=unique)
    if not isinstance(body, dict):
        raise ValueError("expected a JSON object with the recorded controls")
    finite(body)
    return body


def differences(a, b, prefix=""):
    if isinstance(a, dict) and isinstance(b, dict):
        for key in sorted(set(a) | set(b)):
            path = prefix + "." + key if prefix else key
            if key not in a or key not in b:
                raise ValueError(f"missing recorded field on one side: {path}")
            else:
                yield from differences(a[key], b[key], path)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            raise ValueError(f"different record counts: {prefix}")
        else:
            for i, (x, y) in enumerate(zip(a, b)):
                yield from differences(x, y, f"{prefix}.{i}")
    elif (
        type(a) is bool and type(b) is not bool or type(b) is bool and type(a) is not bool or a != b
    ):
        yield prefix


def verify(paths, required, vary=(), size=None):
    if not paths:
        if vary:
            raise ValueError("--vary needs two --meta files")
        return False
    a, b = map(strict_json, paths)
    for doc in (a, b):
        for key in required:
            if (
                key not in doc
                or doc[key] is None
                or doc[key] == {}
                or (isinstance(doc[key], str) and not doc[key].strip())
                or (doc[key] == [] and key != "lights")
            ):
                raise ValueError(f"missing control: {key}")
        if "rate" in required and (type(doc["rate"]) not in (int, float) or doc["rate"] <= 0):
            raise ValueError("rate must be a positive number of frames per second")
        for key in ("width", "height"):
            if type(doc[key]) is not int or doc[key] <= 0:
                raise ValueError(f"invalid {key}")
        if size and (doc["width"], doc["height"]) != size:
            raise ValueError("recorded resolution differs from actual images")
        for key in LABELS:
            if key in doc:
                if not isinstance(doc[key], str):
                    raise ValueError("mode and label may only contain text")
                doc.pop(key)
    changed = set(differences(a, b))
    for key in set(vary):
        if key.split(".")[0] in RESERVED or key not in changed:
            raise ValueError(f"invalid or unchanged treatment field: {key}")
    unexpected = sorted(changed - set(vary))
    if unexpected:
        raise ValueError("uncontrolled difference: " + ", ".join(unexpected[:12]))
    return True
