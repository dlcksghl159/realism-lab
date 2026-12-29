"""Optional measurement of one published high-speed clip. No download or image export.

Supply the original silent video track, 1920x1080, from Phonon.b (2019).
https://commons.wikimedia.org/wiki/File:Alcedo_atthis_return_foothold.webm
The clip is CC BY-SA 4.0. https://creativecommons.org/licenses/by-sa/4.0/
This script reports intervals. Inspect the source to verify the same wing is visible.
"""

from pathlib import Path
import argparse
import cv2
import numpy as np


def reach(im, frame):
    # Follow the approach with a coarse, moving search box in this shot.
    left = int(min(870, max(0, frame * 2.89 - 93)))
    top = int(min(500, 1020 - frame * 2.6))
    b, g, r = im[top : top + 580, left : left + 710].astype("int16").transpose(2, 0, 1)
    _, back = np.where((b - r > 64) & (g - r > 38) & (b > 110))
    columns = np.where(((b - r) > 4).sum(axis=0) > 6)[0]
    if len(back) and len(columns):
        return int(np.median(back) - columns[0])
    return -1


def timing(clip):
    values = []
    cap = cv2.VideoCapture(str(clip))
    try:
        for k in range(390):
            ok, frame = cap.read()
            if not ok or frame.shape != (1080, 1920, 3):
                raise ValueError("Use the original resolution and order")
            if k >= 100:
                values.append(reach(frame, k))
    finally:
        cap.release()
    smoothed = np.convolve(values, np.ones(9) / 9, "same")
    for cut in (105, 125, 145, 155):
        selected = np.flatnonzero(smoothed >= cut)
        groups = np.split(selected, np.flatnonzero(np.diff(selected) > 1) + 1)
        if len(groups) != 5:
            raise ValueError(
                "Check the crop and colors against the source before interpreting the periods."
            )
        centers = [100 + float(np.mean(g)) for g in groups]
        print(
            cut,
            centers,
            round(960 / np.mean(np.diff(centers)), 3),
            "Hz if frames are consecutive",
        )


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("clip", type=Path)
    timing(p.parse_args().clip)
