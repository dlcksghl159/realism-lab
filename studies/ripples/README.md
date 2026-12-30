# Why does the buoy miss the water?

Freeze a side view as a crest passes a post. The mesh vertex that started at the post has moved **36 cm to the right**. Its height now puts a painted waterline **12 cm too high**. Repeating the same shader math on the CPU faithfully reproduces the error.

![At a post the displaced surface reads −24.3 mm while its old label gives +100 mm. A separate top view shows two possible mesh diagonals differing by 41.8 mm at their crossing.](contact.svg)

These are [two separate tests](crest.md). The left uses one wave a sixth of a period into the shot. The right shows the biggest discrepancy on our coarsest grid with two crossing waves.

| What the player sees | Change just one thing | What happened here |
| --- | --- | --- |
| A bobber dips through the edge of a 2D pool | [Solve for the point under it](crest.md#find-the-point-under-the-post) | Four updates cut the largest height miss from 124.527 to 4.356 mm. A steeper crest still missed by 34.734 mm. |
| A floating prop jumps when the water mesh changes | [Swap the diagonal](crest.md#ask-the-drawn-surface) | Identical corners gave different contact heights. A single aligned wave concealed the failure. |
| A ring catches light on the wrong side | [Differentiate the displaced surface](crest.md#light-the-same-shape) | Mixing two coordinate systems tilted one normal by almost 24°. |
| A working side view explodes in a top view | [Change the number of neighbors](tank.md#stress-the-shortest-wave) | The same step ratio of 0.72 amplified a checkerboard billions of times in one second. |
| Splashes slowly empty a sealed pool | [Measure the average height after a tap](tank.md#give-a-dent-a-rim) | A balanced rim removed the drift, even near a wall. |
| A ring bounces off empty space | [Change the damping near the edge](tank.md#listen-for-a-return) | The wider pulse still returned at 17.5% of incident peak through a 1 m ramp. |
| Sun flecks pop under a slow zoom | [Average the light across one pixel](sampling.md#shade-a-strip-of-water) | With one full cycle in the pixel, the exact average slope made one lighting error worse. |
| Ripples reverse when the camera moves | [Count cycles per frame](sampling.md#ride-along-with-the-camera) | A 21 Hz crossing gave exactly the same 30 Hz samples as a −9 Hz crossing. |

## Build one shot

1. **Mark the waterline.** Paint a fixed tick on a dock and attach a second mark to the surface. In a side view, draw the upper edge and reuse those points to close the fill. In 3D, turn on the wireframe and show a vertical query at the hull. Check both marks before lighting.
2. **Add one impact.** Drop a pebble on a known tick. Compare a line of simulated heights with a square patch seen from above. Both can drive a 2D game. The patch can also deform a 3D grid. Mark the first arriving crest and what comes back from each edge.
3. **Add the light last.** Start with an untextured surface, one broad reflection and one small bright source. Move the camera past the post in both directions. Reduce the mesh resolution, render resolution and display rate separately. Keep the same simulation clock and contact timeline.

Production systems often separate these jobs. In [Ang and colleagues’ SIGGRAPH 2018 talk summary, §1](https://history.siggraph.org/wp-content/uploads/2022/09/2018-Talks-Ang_The-Technical-Art-of-Sea-of-Thieves.pdf), an FFT ocean, foam around intersections and a local water simulation on deck serve different needs. Our experiments use much smaller models. For adjacent failures see [mirror clipping](../docks/water.md), [focus through a rippled reflection](../reed/layers.md), [stream arrival](../tea/pouring.md) and [dye transport](../light/dye.md).

## Put the marker in a game

Use the [small JavaScript module](../../skills/realism-lab/scripts/swell.mjs) from the [water guide](../../skills/realism-lab/references/environment.md#put-a-marker-on-a-moving-crest). [Compare two ways to handle steep crests](inverse.md) on a new set of crossing waves, including a case where a unique solution still exhausted the step budget.

## Reproduce

Run from the repository root with Python 3.10 or newer.

```sh
python -S studies/ripples/check.py
```

[The script](check.py) recomputes 11 tables and the diagram, checks independent identities and exits nonzero on a mismatch. The inputs are formulas and small arrays. No downloads, packages, renderer or writes are needed. Use `--tables` or `--plot` to print a fresh calculation without comparing it to the publication.

All tests use synthetic inputs and double precision. Reported maxima cover the sampled cases. Zero in a table can mean rounding. These tests measure geometry, discrete wave travel and a toy light response. They leave device precision, frame cost, visual preference and real fluid behavior open.

[Study index](../) · [MIT code](../../LICENSE) · [CC BY 4.0 writing and diagram](https://creativecommons.org/licenses/by/4.0/)
