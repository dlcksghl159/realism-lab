# First contact in a swing

A player steps through a dangerous arc. At one frame rate the attack hits. At another, it misses. This study starts with one question. What did the collision query actually test?

[![Did it hit? At 24 Hz the test hits, at 144 Hz it misses.](../../docs/media/impact/arc.jpg)](https://dlcksghl159.github.io/realism-lab/arc/)

[**Try the 3D replay**](https://dlcksghl159.github.io/realism-lab/arc/) · [Watch 26 seconds](https://dlcksghl159.github.io/realism-lab/arc/#film) · [Build the demo](#inspect-the-swing)

| What to inspect | Where to start |
| --- | --- |
| An inside hit and a miss at high frame rate | [197,640 scheduled attacks](arc.md) and the [analytic construction](arc-plan.md) |
| A moving target and an almost parallel graze | [Two panels of 4,096 3D motions](space.md) |
| Single and double precision in Godot | [Separate the input and the calculation](space.md#a-second-reader-in-godot) |
| The cost of testing a crowd | [Which candidates can we skip?](crowd.md) |
| When contact turns into damage | [Guard openings, cancellations and repeated targets](windows.md) |
| The same decision in four languages | [98,304 attack replays](ledger.md) |
| A warning that never reaches the screen | [Matched hitches and a one-microsecond tie](cues.md) |
| Bringing it into a project | [Portable guide and examples](../../skills/realism-lab/references/impact.md) |

## Replay

Run from the repository root. The Python checks need Python 3.10 or newer. The Node commands use Node 22 with no third-party modules. No render driver or network is required for these checks.

```sh
python -S studies/impact/arc_score.py
python -S studies/impact/space_score.py
python -S studies/impact/crowd_score.py
python -S studies/impact/windows.py
python -S studies/impact/window_score.py
python -S studies/impact/tie_score.py
python -S studies/impact/ledger.py
python -S studies/impact/cue_score.py
python -S studies/impact/precision.py
npm run test:impact
```

For the full scalar replay of the moving fixtures and the two precision treatments, run the following.

```sh
python -S studies/impact/swing_cases.py
python -S studies/impact/digits.py
node studies/impact/cost.mjs
```

For a stock Godot 4.8 installation set `GODOT` to the executable or put `godot` on the path. These checks start a temporary project with trusted scripts. The sample test also imports an animated triangle, follows a moving platform and moves a HUD marker.

```sh
python -S tests/godot_examples.py
python -S studies/impact/port.py
python -S studies/impact/port.py --mode scalar
python -S studies/impact/port.py --mode vector
python -S studies/impact/port.py --mode expense
python -S studies/impact/crowd.py
python -S studies/impact/crowd_score.py --local
```

Cost captures write to `.local/impact/`. `--write` on a capture or scoring command replaces the matching archive. Use a disposable checkout. Keep new devices, seeds and changes to the motion model separate.

## Read the data

- [Arc records](arc.md#inspect-or-regenerate) are time-indexed and measured in ns.
- Moving files use `moving` for seed 192929 and `fresh` for 192931. `cases` stores the inputs. `truth` and `rounded` store the verdict, lower phase, upper phase and scalar evaluations. The phase spans 240 ms. A null bound indicates absence of contact on a clear result.
- `swing` and `follow` store the first and second JavaScript queries. Each row contains verdict, two bounds, number of poses, precision status, limit reason, 60 Hz result phase and 60 Hz sample count. The GDScript captures `godot`, `scalar` and `vector` use the first six fields plus a file-level version.
- [Crowd runs](crowd-runs.json.gz) include one capture of the target identities and five groups of timed trials per arrangement and size. Entries A through E follow [the table](crowd.md#what-to-keep). Time is in µs per group. [The scorer](crowd_score.py) also checks that the smaller lists preserve the corresponding prefixes.
## Inspect the swing

[Drag the blade](https://dlcksghl159.github.io/realism-lab/arc/) · [Watch the silent comparison](https://dlcksghl159.github.io/realism-lab/arc/#film) · [Open case 340 at 62 ms](https://dlcksghl159.github.io/realism-lab/arc/?case=340&test=seven&hz=24&zoom=1&at=61.997794118)

The instrument is a visualization. It overlays a horizontal capsule and sample paths on an engraved turntable. The orange post represents the vertical target. The handle, mounting hardware, glow, labels and engraved lines have no say in a hit. The clock runs at one sixteenth speed when playing. It is independent of the test rate. Use the arrows on the slider to step 1 ms, Shift and arrows for 0.01 ms, or the buttons beside Play to step between actual samples.

The [interface](../../web/impact) uses the study queries. The [replay check](../../tests/arc-replay.mjs) checks 9,882 analytic entry times against Python and all 988,200 method results against saved times. It also checks the gap at the reported time of each positive test. A false positive should still have a witness on the wrong test geometry. The 131,760 camera checks cover the target silhouette in ten viewport shapes, two angles and two magnifications. They do not measure legibility.

To serve a local copy, run `python tools/serve.py` in one terminal and open [the replay](http://127.0.0.1:4178/arc/). After `npm ci` and installing the Playwright Chromium browser, use a second terminal to run `npm run test:arc` or `npm run build:arc` after editing the source. The browser test covers keyboard, drag, sharing, resizing, film playback and fallbacks. See [sources and rights](../../ATTRIBUTION.md#did-it-hit).

The [film script](shots.mjs) draws the same case at two rates with custom camera framing. It pauses each run near the central crossing, 61.997794 ms, displayed as 62.00 ms. The moving plates and time counter show the true sampled poses and gaps. The edit slows the last part of the swing. The output frame rate does not measure game performance.

With the local server running and FFmpeg on the path, use `node studies/impact/reel.mjs --preview` for selected frames or omit the flag to capture both MP4 sizes in `.local/impact/movie/`. The film is silent. Read the summary and tap **Open this frame** to repeat the comparison. A GPU or codec difference can change the bytes of a new capture.
