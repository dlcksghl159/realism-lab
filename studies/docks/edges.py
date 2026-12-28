"""Replay the interaction study from an immutable game in local Git history."""

import argparse
from pathlib import Path
import json
import shutil
import subprocess

from stage import ROOT, prepare, prepare_revision

REVISION = "3975df2ece3575c474330fb1aaf9325125e2ab00"
CACHE = ROOT / ".local/docks/edges"
POLICIES = ["current", "instant", "delay", "clear", "game"]


def replace(path, old, new):
    data = path.read_text(encoding="utf8")
    if data.count(old) != 1:
        raise ValueError(str(path))
    path.write_bytes(data.replace(old, new).encode())


def setup(name):
    project = (
        prepare(CACHE / name, "edges.gd")
        if name == "game"
        else prepare_revision(CACHE / name, "edges.gd", REVISION)
    )
    # This fixture must never read or write the player's profile.
    replace(project / "main.gd", "\thelm.restore()", "\thelm.options.sound = false")
    replace(project / "src/menu.gd", "if not helm.save():", "if false:")
    script = project / "src/crossing.gd"
    if name == "instant":
        replace(script, "pending = .19", "pending = dt")
    elif name in ("delay", "clear"):
        replace(
            script,
            "\tpending = maxf(0.,pending-dt)",
            "\tvar expiring := pending>0. and pending<=dt\n\tpending = maxf(0.,pending-dt)",
        )
        replace(
            script, "elif use and cooldown == 0.:", "elif expiring and pending<=0.:"
        )
    if name == "clear":
        replace(
            project / "main.gd",
            "\thelm.clear()\n\tif hud.capture:",
            "\thelm.clear()\n\tgame.pending = 0.\n\tgame.actor.queued = 0.\n\tif hud.capture:",
        )
    return project


def run(exe, name):
    base = [exe, "--headless", "--single-threaded-scene", "--path", str(setup(name))]
    for args in (
        ["--import", "--quit"],
        ["--fixed-fps", "60", "--quit-after", "110000", "--", name],
    ):
        result = subprocess.run(
            base + args, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=350
        )
        out = result.stdout.decode("utf8", "replace")
        if result.returncode or "ERROR" in out:
            errs = [line for line in out.splitlines() if "ERROR" in line]
            raise RuntimeError(str(errs[:3]) + out[-480:])
    rows = [json.loads(r[4:]) for r in out.splitlines() if r.startswith("ROW ")]
    assert (
        len(rows)
        == {"current": 294, "instant": 288, "delay": 288, "clear": 6, "game": 294}[name]
    ), (name, len(rows))
    print(name, len(rows), rows[18 if name != "clear" else 0], flush=True)
    path = CACHE / (name + ".jsonl")
    path.write_bytes(
        "".join(json.dumps(r, separators=(",", ":")) + "\n" for r in rows).encode()
    )


if __name__ == "__main__":
    flags = argparse.ArgumentParser(description=__doc__)
    flags.add_argument("--godot", default="godot")
    flags.add_argument("--policy", choices=POLICIES)
    args = flags.parse_args()
    binary = str(Path(shutil.which(args.godot) or args.godot).resolve(strict=True))
    for p in [args.policy] if args.policy else POLICIES:
        run(binary, p)
