"""Check the Wake studies read-only, without rendering, npm or a network."""

import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
TESTS = (
    "numerical.py",
    "compact.py",
    "diagrams.py",
    "images.py",
    "contact/check.py",
    "follow/check.py",
    "limit/check.py",
    "film/check.py",
)


def main():
    # Isolate each study's local imports. A failed child must fail the suite.
    for name in TESTS:
        script = HERE / name
        subprocess.run(
            [sys.executable, "-B", "-S", "-X", "utf8", str(script)],
            cwd=script.parent,
            check=True,
        )


if __name__ == "__main__":
    main()
