# Shooting five performances

[See the film](https://dlcksghl159.github.io/realism-lab/quiet/) · [Timing and choices](README.md) · [Why the final cut changed](delivery.md)

## The smallest useful check

From the repository root, Python 3.10 or newer with the standard library checks the recorded measurements, pose times, web files, stills and part of the pixel analysis. With FFmpeg and FFprobe available you can also decode every film on the page. No Blender installation is needed for this step.

```sh
python -B -S studies/thimble/quiet/check.py
python -B -S studies/thimble/quiet/edges.py
python -B -S studies/thimble/quiet/check.py --media docs/media/quiet
```

All times are integer drawing numbers starting at zero. Frame 102 starts 102/24 seconds into the film. The ten movies alone use 14,026,559 bytes on the site. Before comparison the page names one movie and a shared cover. [The stills](stills.tsv) are made from decoded films, with a 960-pixel-wide WebP for the bench and a native 128 × 72 PNG for the side. Decoders, scaling and screen profiles can change colors. Use the recorded YUV data for the numeric comparison.

## Render from source

We used Blender 4.5.11 LTS with Cycles and OptiX, FFmpeg 7.1.1 with libx264 and libwebp, and Python. The scripts make the actor, 124,910 fibers, room, performance, light and camera in code. Use new output directories. The two sets of PNGs alone occupied 1.15 GB in this run. CPU rendering is possible with `--device CPU`. Rendering and codec changes can alter individual samples. Compare fresh output to its own inputs.

```sh
blender -b -t 8 --factory-startup --disable-autoexec --python-exit-code 7 -P studies/thimble/seam/shoot.py -- --out .local/quiet/master --device OPTIX --samples 88 --width 1920 --density 1
blender -b -t 8 --factory-startup --disable-autoexec --python-exit-code 7 -P studies/thimble/seam/shoot.py -- --out .local/quiet/profile --device OPTIX --samples 16 --width 384 --density 1 --side
```

To check the framing first, append `--frames A102 B102 C102 D102 E102` and use a separate output directory. A full run uses [408 drawings per camera](../seam/shoot.py). We render A all the way through, then just 60 drawings each for B–E. The renderer spent about 102 minutes on the bench and five on the side in this run. The [final edit](match.py) shares six more drawings when the pairs match at 137–139. It checks the poses in the render log before reusing those pictures.

## Encode and measure

The three outputs are 1920 × 1080 (print), 1280 × 720 (bench) and 128 × 72 (side). The first two use the same 1920-wide source. The third uses the separate 384-wide render. H.264 starts a fresh segment at 80 and 140. The two later edits add 137. Only that three-frame segment gets a lower CRF in the last edit. We use 8-bit 4:2:0 limited range, a BT.709 matrix and primaries, an sRGB transfer tag and no soundtrack.

To build only the finished films, run the `match.py` command without `--boost 0` for each edition and run its final `compare.py` command. To study all three versions, the following Python loop calls the scripts in order. Save it outside the source tree and run it from the repository root.

```python
from pathlib import Path
from subprocess import run
import sys

code = Path("studies/thimble/quiet")
out = Path(".local/quiet")


def call(script, *args):
    run([sys.executable, "-B", code / (script + ".py"), *args], check=True)


for edition in ("print", "bench", "side"):
    src = out / ("profile" if edition == "side" else "master")
    call("encode", src, out / "first", edition)
    call("match", src, out / "splice", edition, "--boost", "0")
    call("match", src, out / "final", edition)
    call("compare", src, out / "first", edition, "--out", out / "scores1")
    call("compare", src, out / "splice", edition, "--out", out / "scores2", "--matched")
    call("compare", src, out / "final", edition, "--out", out / "scores3", "--matched")

call("combine", out / "scores1", out / "scores2", out / "scores3", "--out", out / "tables")
```

Omit `--out` in the final call to verify an exact reproduction against this edition. [combine.py](combine.py) compares the unchanged rows and stores the short splice only once per film. We repeated the full measurement on all 45 films and checked the six tables. [Delivery notes](delivery.md) give the commands for inspecting a single pair and repeating the decoded comparisons. For an exact copy of the approved edit, `python -B studies/thimble/quiet/publish.py .local/quiet/final .local/quiet/web` checks the movie digests and creates a **new** directory of movies and stills. It will refuse a different render.

## Try the player locally

Run `npm ci` for the development tools. Build the [nine-language page](../../../web/quiet/build.mjs) with `npm run build:quiet`. The CJK faces are checked in. To update those after editing the text, use `python tools/quiet_type.py --build --fetch` with fontTools and Brotli. The subsetter uses the pinned [Noto sources](../../../tools/reading_type.py).

Serve `docs` on port 4196 with `python tools/serve.py --port 4196` for byte ranges, or set `LAB_URL` to the site root with a trailing slash. Run `npm run test:quiet` in another terminal. Repeat with `LAB_ENGINE=firefox` and `LAB_ENGINE=webkit` if those Playwright browsers are installed. The browser needs H.264 support for the film tests.

The [interaction checks](../../../tests/quiet.mjs) try a missing movie, optional notes, switching languages, exact stills, keyboard controls and two layouts at nine widths per language. The [playback check](../../../tests/quiet-media.mjs) samples colors in each second of all ten films. Browser callbacks can skip frames. Windows WebKit reported the displayed video box on this system, even though the underlying track stayed 1280 wide. The packet and decode checks above cover the source films.
