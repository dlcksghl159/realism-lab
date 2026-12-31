# Leave the last 3 mm for release?

Drag the spool to the stand. Hold still for a moment. **Can you still pull it away?** In every replay here, yes. One animation has already shown the exact picture of a finished move.

For a first playtest, put **Reserve** and **Distance** side by side. Both leave at least 3 mm of lift until release and place the spool immediately on a valid drop. Reserve keeps lowering after the pointer stops. Distance stops with the pointer. For quick drops at the edge, keep the simpler **Hover**. All four tied on that path.

## Try it in a drag

Start 12 mm up. Each tick, find where the foot would sit if you placed the spool now. Test that point against the stand’s 6 mm radius. Choose a height, then [solve the grip again](../pin/) so the point you touched stays under the pointer. Drive both shadows from that height. Only a valid release commits the move.

* **Hover** holds 12 mm until release.
* **Seat** lowers all the way over six ticks in range, 100 ms at 60 Hz.
* **Reserve** uses the same clock and stops at 3 mm. Each interval inside adds one tick. Each sample outside takes one back. Clamp the clock to 0–6.
* **Distance** also stops at 3 mm. Use the proposed placement’s depth inside the circle as progress, from zero at the edge to full at the center.

The three descents use the same smooth curve in the [plan published before the run](before.md). In a careful lift, [Westling and Johansson](https://www.cns.nyu.edu/~david/courses/sm12/Readings/Westling1987.pdf) observed contact before unloading the grip. [Luciw and colleagues](https://www.nature.com/articles/sdata201447.pdf) timed replacement and finger release separately. We took that separation of events into the game and chose our own timings and paths.

## Rewind to arrival

On the pause, both 3 mm versions finish with exactly the same step. In the oblique view the offset of the cast shadow from its seated position changes by **6.66 px** on release. Rewind to the tick when the proposed placement travels the last 7 mm. Distance lowers the spool 9 mm in that tick, changing the offset by **21.22 px**. Reserve spreads that descent across the next six ticks.

![Seven heights over 100 ms. At cutoff 12 every overhead step leaves zero qualifying pixels outside the cover, yet the endpoints differ in 685 pixels.](pause.svg)

The side drawings illustrate height. The counts come from the two game cameras at 288 × 216. Count a pixel once if any RGB channel changes by at least the stated cutoff. Ignore a disk of radius 24 px around the pointer in **either** picture, as if a finger stayed on the screen.

At cutoff 12, every overhead step in the diagram scores zero even with the cover removed. Compare the endpoints directly and **685** pixels outside the cover qualify. Small changes can accumulate. At cutoff 4, five of the six steps register. Turn both shadows off and the overhead pictures at 0, 3 and 12 mm match down to the last byte. These cutoffs describe the pictures. Visibility in play remains an open question.

## Count the whole approach

The table gives the largest step in pixels, **overhead / oblique**. Track a point in the soft cast shadow. At each tick subtract its screen position with the spool seated at that same pointer. Measure the change in this offset between ticks. This removes the seated motion along the route. Perspective can still change the offset at a fixed height.

| Version | Pause | Slow | Correct | Fast edge |
| --- | ---: | ---: | ---: | ---: |
| Hover | 17.39 / 27.76 | 17.39 / 27.76 | 17.39 / 27.80 | 17.39 / 27.61 |
| Seat | 4.19 / 6.77 | 4.19 / 6.79 | 4.19 / 6.79 | 17.39 / 27.61 |
| Reserve | 4.35 / 6.66 | 4.35 / 6.66 | 4.35 / 6.66 | 17.39 / 27.61 |
| Distance | 13.04 / 21.22 | 4.35 / 6.66 | 7.73 / 11.97 | 17.39 / 27.61 |

On the oblique pause the spool’s bottom center peaks at 2.19 px for Hover, 0.52 for Reserve and 1.66 for Distance by the same measure. On the slow approach both 3 mm rules produce identical poses. At the fast edge the first valid sample comes on release.

**A smaller shadow step can accompany a larger picture change.** Count the whole moving board outside the cover at cutoff 12, including pointer travel. During the sampled oblique pause sequence Distance peaks at 3,665 changed pixels on arrival. Hover peaks at 3,231 on release. Reserve peaks at 2,453 on approach. On release both 3 mm versions change 1,375.

## What if the player changes their mind?

Seat reaches the desk while held. In the last three ticks of both nine-tick pauses, the board matches a completed placement exactly, even uncovered. That is **12 of 36** held pictures across both views. The coarsest cutoff, 32, counts two more matches. During correction the spool then slides 3 mm on the desk. On the pull-away it slides 6 mm and lifts again.

The other versions never match placement in those windows. To pass the [selection rule](before.md#budget-and-decision) they also have to beat Hover on both pause and slow peaks and hold or improve on the remaining two. Reserve and Distance pass under all three cover conditions and four cutoffs. On the pull-away alone, Hover has the smallest peak cast step, 0.23 px oblique against 5.22 for Reserve and 21.22 for Distance. In each version, the pause and pull-away agree through tick 20.

All 96 replays preserved the grip within 0.000001 px and hit no stops. Each success committed once. After a miss 0.25 mm past the edge or a cancellation, the spool returned to the left stand with zero commits. A fresh simulated grab succeeded on the next tick. A playtest should ask separately when the spool felt supported, whether the player could still move it and which motion they preferred.

## Recheck

Run these from the repository root. The first command checks the saved evidence offline with Python 3.10 or newer. The second command uses the project’s Node dependencies and Playwright Chromium to render again in memory. Both commands leave the files unchanged.

```sh
python -X utf8 -B -S studies/spool/settle/check.py
node studies/spool/settle/capture.mjs
```

[check.py](check.py) independently projects the paths at both sizes, including 960 × 600 for geometry alone. It checks source and table hashes, repeated poses, count consistency, the selection rule and the diagram. It prints peaks and release values for every sampled path. Fresh pixel counts require [capture.mjs](capture.mjs). The [recorded run](capture.json) used Chromium 145.0.7632.6 on Windows, software Canvas, SwiftShader and Three.js r180. It drew 400 replay frames and 30 checks. Exact counts can vary with the renderer.

* [Motion](motion.tsv) records the first peak tick within tolerance, release values, contact and recovery. A dash means the reset step was excluded. [Replay](replay.mjs) includes a billionth of a millimetre for rounding at the boundary.
* [Pixels](pixels.tsv) labels consecutive pairs by their second tick. `place` compares a held frame with placement there. `all`, `center` and `left` give the full board, the centered cover and a cover 6 px left.
* [Controls](controls.tsv) pair heights with both shadows on or off, switch shadows at fixed height and repeat poses. The diagram uses `lit3-12` for the direct endpoint comparison.

Only for a deliberate update, `capture.mjs --record` replaces the four numeric records and `check.py --figure` redraws the diagram.
