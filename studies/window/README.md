# What was in front when the player tapped?

[Inspect three pixels](https://dlcksghl159.github.io/realism-lab/pick/#shutter) · [Use the helper in four languages](../../skills/realism-lab/references/visible.md) · [Plan](plan.md) · [All counts](result.json)

The pointer is on a dark slat. A two-pixel strip of orange used to be visible there. The old answer is item 9, which is now entirely hidden. A faster read of the wrong frame will still give the wrong answer.

### What we checked

[14 planes](set.mjs) at depths 2, 4 and 8 face a perspective camera with a 128 px focal length. A mask cuts holes in some planes. Hard edges avoid exactly covering sample centres. World Y points up, output rows run down. The CPU intersects a ray through each pixel centre with each plane in depth order. A separate [WebGL2 integer pass](pass.mjs) projects the planes, discards fragments in the cutouts and uses a depth buffer. We read the entire image synchronously for this check. This is a correctness test, not a timing recommendation.

Each group asks about nine positions from two travel directions. The current viewpoints repeat across directions. The prior camera differs by 0, 1, 4 or 12 units of 1/64 world distance. This moves the foreground shutter by 0, 1, 4 or 12 pixels and the back plane by a quarter as much. There is no assumed refresh rate. Including previous poses gives 63 distinct positions. Full and half resolution, each in two draw orders, gave **252 renders**. The two methods agreed at all 5,806,080 samples using Chromium with ANGLE and SwiftShader. The coverage convention is a single centre sample. A filtered, jittered or translucent display may need another policy.

## What changed

At each speed, 18 views × 36,864 points gives 663,552 requests. Each group contains 175,942 visible items, 284,516 blanks and 203,094 blockers. A change between a blocked action and a gap counts too. These are image addresses, not observed player actions.

| Foreground shift | Disagreements with last image | Chose an item through a current blocker | Disagreements with half size, last image | Correct replies also lost by dropping the entire last image |
| ---: | ---: | ---: | ---: | ---: |
| 0 px | 0 | 0 | 27,364 | 663,552 |
| 1 px | 23,742 | 4,469 | 35,811 | 639,810 |
| 4 px | 85,818 | 15,701 | 97,184 | 577,734 |
| 12 px | 220,560 | 42,485 | 228,602 | 442,992 |

If the only result available is for a different pose token, the helper returns unavailable on **all** requests. The last column is the number that happened to match. Even a stationary camera may have a new token. Store a matching snapshot at input, or provide an explicit fallback. Rejecting every reply indefinitely would make the game unplayable.

At a four-pixel shift the following checks use the exact same requests. The half-size pass has 128 × 72 cells. The control for coordinate conversion reads the opposite row. “Missed” includes clear and blocked results on a requested item.

| Reader | Missed item | Wrong item | Item on blocker | Item on blank | Blank became blocked | Blocker became blank |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Current, full resolution | 0 | 0 | 0 | 0 | 0 | 0 |
| Ignore all cutouts | 86,394 | 11,774 | 0 | 13,760 | 90,996 | 0 |
| Current, half resolution | 7,882 | 1,818 | 3,080 | 4,788 | 4,936 | 4,860 |
| Previous, full resolution | 22,429 | 3,918 | 15,701 | 6,977 | 18,510 | 18,283 |
| Previous, half resolution | 25,607 | 4,549 | 16,702 | 9,103 | 20,858 | 20,365 |
| Wrong Y direction | 83,110 | 30,876 | 38,848 | 44,262 | 59,750 | 59,750 |

### Even a correct direct hit test can leave a hidden candidate

Item 9 is completely covered at every current pose. Take the same four-pixel group. A search within four pixels of the whole projected rectangles selects it **1,812 times**. Even after guarding all direct hits, it still wins **118 blank points**. The helper that searches visible sample centres with a lead over two never selects it.

This does not establish a good default for assistance. The visible search still takes 46,164 blank actions for items, blocks 56,610 and leaves 19,418 undecided. A direct-only rule preserves all 284,516. The [separate intent study](../choice/README.md) includes both requests for items and deliberate background actions. The rectangle policy changes both the distance measure and the candidate set. This comparison isolates an impossible item, not how much either factor contributes to overall selection accuracy.

For a small counterexample set the horizontal pan to 12 and the direction to −1. The current camera is at (12, 4) / 64 and the previous at (16, 4) / 64. At sample (106, 117) the previous image picks item 9. At (87, 95) the half-size image picks item 2. Both points are now blocked. At (110, 116) a full rectangle in reach belongs to hidden item 9. The actual centre sample is a gap. The visible candidates do not clear the lead threshold.

## Run

From the project root, with Node and Python 3. The render comparison also needs the pinned Playwright dependency and its Chromium browser.

```sh
node studies/window/study.mjs
node studies/window/render.mjs
python -S studies/window/crosscheck.py
```

For the same [portable checks](crosscheck.py) append `--skill path/to/realism-lab` to select an installed skill. Add `--godot path/to/godot`, `--csc path/to/csc.exe` on Windows and `--cxx path/to/clang++` or `--zig path/to/zig` for native runs. The Python oracle groups samples by ID, then compares square roots. Each helper uses an integer test and bounds its search. The test covers 72,043 synthetic requests including every assignment of four labels to the eight neighbours of one blank. Each such assignment uses one reach and lead pair. Other cases include malformed regions, padded rows, extreme legal margins, reused IDs with distinct tokens and translated points.

We executed the JavaScript and GDScript helpers with Node and Godot 4.8 and compiled the C# and C++17 helpers outside engine editors. Browser checks also compare colours at the centre of each magnifier. None of this measures platform readback costs, real touch behaviour or whether the control is fun to use.
