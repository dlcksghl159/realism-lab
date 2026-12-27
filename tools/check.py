"""Offline integrity and regression checks. Runs with the Python standard library."""

import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
CHECKS = (
    "tools/credits.py",
    "studies/discovery/analyze.py",
    "studies/intake/analyze.py",
    "studies/filter/analyze.py",
    "studies/foliage/analyze.py",
    "studies/sweep/analyze.py",
    "studies/reflect/analyze.py",
    "studies/reflect/offaxis.py",
    "studies/direction/replay.py",
    "studies/runtime/analyze.py",
    "studies/motion/analyze.py",
    "studies/motion/masks.py",
    "studies/ground/replay.py",
    "studies/ground/timings.py",
    "studies/ground/wheel_data.py",
    "studies/ground/verify_media.py",
    "web/ground_data.py",
)


def main():
    if sys.version_info < (3, 10):
        raise SystemExit("Use Python 3.10 or newer.")
    options = dict(cwd=ROOT, env={**os.environ, "PYTHONDONTWRITEBYTECODE": "1", "PYTHONUTF8": "1"})
    flags = ["-S"] if sys.flags.no_site else []
    run = [sys.executable, *flags, "-X", "utf8"]
    subprocess.run([*run, "-m", "unittest", "discover", "-s", "tests"], check=True, **options)
    for job in CHECKS:
        run_job = subprocess.run([*run, job], **options, stdout=subprocess.PIPE)
        if run_job.returncode:
            sys.stdout.buffer.write(run_job.stdout)
            raise SystemExit(f"Failed: {job}")
        print("Verified", job, flush=True)
    print("Offline checks complete. See tests/browser.mjs for browser checks.")


if __name__ == "__main__":
    main()
