"""Nine short animation exports. Rebuild one with python studies/moon/clips.py --level 1."""

from argparse import ArgumentParser
import numpy as np

from bench import WORK, Y
from hero import make
from interchange import export, meshes


def stage(x, smooth):
    z = np.clip(x, 0, 1)
    return z * z * (3 - 2 * z) if smooth else z


def opening(s, name):
    frames = np.linspace(0, 1, 31)
    smooth = name == "Ease"
    h = 0.72 * stage(frames / 0.36, smooth) if name != "Sweep" else frames * 0
    phase = stage((frames - 0.36) / 0.64, smooth) if name != "Sweep" else frames
    tracks = [dict(name="Lift", translation=s.pivots["Lift"] + Y * h[:, None])]
    for sign, k in [(-1, "WingL"), (1, "WingR")]:
        yaw = sign * phase * np.deg2rad(48) / 2
        roll = sign * phase * np.deg2rad(32) / 2
        a, b, c, d = np.cos(yaw), np.sin(yaw), np.cos(roll), np.sin(roll)
        q = np.stack((b * d, b * c, a * d, a * c), axis=1)
        tracks.append(dict(name=k, translation=s.pivots[k] + Y * h[:, None], rotation=q))
    return dict(name=name, seconds=frames, tracks=tracks)


def build(level):
    for fit in [False, True]:
        s = make(level, fit, fit)
        m = meshes(s)
        for name in ["Open", "Ease"] if fit else ["Sweep"]:
            clip = opening(s, name)
            export(s, WORK / f"{name}{level}.glb", m, animation=[clip])


if __name__ == "__main__":
    cli = ArgumentParser()
    cli.add_argument("--level", choices=[0, 1, 2], type=int)
    arg = cli.parse_args()
    for d in [arg.level] if arg.level is not None else range(3):
        build(d)
