# The night loom

[Run the pass](https://dlcksghl159.github.io/realism-lab/shuttle/) · [Plan](plan.md) · [Method and sources](method.md) · [Decisions](choices.tsv)

[![A white shuttle runs between a round peg and a diamond peg. Behind the wooden loom a moon rises over a mountain.](preview.png)](https://dlcksghl159.github.io/realism-lab/shuttle/)

**A one-pixel correction can move the problem from the wood to the shuttle.** In the turning view, following the pan took the rail from 62.5% changed dots to zero. The inlay at the shuttle’s nose went from zero to 62.5%. Slow the shuttle by one unit per step and the same correction steadies both.

## Watch the point

1. Play once. Which peg does the bright point pass first? Pause or step to check the crossing. The picture starts at frame 5. Use the return button to include the start.
2. Select **A**, then **B**. Check the box below the enlargements. The right side now shows only changed dots in white. Look for a dark rail and a bright scatter on the nose.
3. Keep B and switch from **5** to **4**. Both samples can go dark. Hold the camera still as a control. A and B then give exactly the same picture while the shuttle travels.
4. Try **C** at five units, with the camera turning. Compare frames 2 and 3. A quiet average can hide a bad step.

The picture uses only black and white. Each enlargement follows a small area of one surface. The large percentage counts changes across **all matched dots of that paint** since the previous step. The smaller number holds the screen coordinates fixed. The viewer uses the displayed pattern origin. The tables below average over all 16 origins of the 4 × 4 tile.

## One grid, two velocities

These are changes at tracked points on the [original Bayer print](passes.tsv) over the whole 64° lens pass. A unit is one pixel at the central pose.

| Shuttle travel per step | Where the grid moves | Rail | Nose |
| --- | --- | ---: | ---: |
| 5 | A · Fixed to the screen | 62.50% | 0% |
| 5 | B · With the pan | 0% | 62.50% |
| 5 | C · Pan on wood, separate shift on shuttle | 0% | 5.99% |
| 4 | A · Fixed to the screen | 62.50% | 62.50% |
| 4 | B · With the pan | 0% | 0% |
| 4 | C · Pan on wood, separate shift on shuttle | 0% | 4.65% |

The flat pass explains the reversal. The loom slides one pixel left. At speed 5 the shuttle moves **four pixels right on the screen**, exactly one tile. A repeats the inlay. B moves the grid left, leaving five pixels of relative travel. At speed 4 the same B leaves exactly four. A one-pixel horizontal shift exchanges ten of the sixteen Bayer dots at these shades.

In 2D, C holds both paints at both speeds. Under perspective it can introduce a jump. The independently rounded inlay center occasionally moves by a different number of pixels from the nearest sample of the same point.

## The first print failed

We [set limits before measuring](plan.md). A shift had to save 10 percentage points on the rail, cost at most 5 points on the nose and keep local shade error within 1.5 white dots RMS in a 7 × 5 window. **Every Bayer version missed the shade limit**, even with a still camera. The error was 1.819 dots across origins. Shifting a tile just permutes those origins.

In a [separate pass](second-pass.md), we ranked the first four dots along a diagonal, one in each row and column. The error fell to **1.029 dots**. The change also helped on [5 × 7 and 9 × 5 windows](windows.tsv). The new slant can reinforce or fight a drawn thread. Inspect the pattern on the rest of the fabric too.

| Shot with the [diagonal tile](diagonal.tsv) | Choice under the original limits | What matters |
| --- | --- | --- |
| Flat or turning, speed 4 | B | Both paints hold. One camera offset is enough. |
| Flat, speed 5 | C | Both hold with a separate offset. |
| Turning, speed 5 | C | Rail changes fall from 50% to 0%. The inlay rises from 0% to 4.79%. |
| Wider 88° turn, speed 5 | A | C costs 7.53 points on the nose. |
| Turning, speed 4.5 | A | C raises nose changes from 10.31% to 20.21%. |
| Still camera | A | The rail already holds. C can still help if only the moving tip matters. |

The 4.79% result is close. A four-point allowance keeps A. If the reader watches a **fixed screen position**, both B and C change 50% of the rail samples on the turn. A wins under a five-point limit there. These are local decisions about two pieces of paint. A reader who loses the tip with C would give us a reason to reverse it.

### Follow the same dot for longer

With B, the diagonal rail changes **0% after one step** and **35.14% after sixteen** in a [direct comparison](intervals.tsv) using endpoints 16 through 40. At sixteen steps the grid has moved by four whole tiles. A and B tie. At fifteen steps B is slightly worse, 33.35% against 32.46%. The nearest pixel over one step can hide a gradual slip. [Why we added other intervals](interval-plan.md)

## Leave the loom

![Three frames show a turning mill wheel and two stippled plates. The wheel shifts left in front of a dark mill and a bright canal.](canal.svg)

The [reserved camera](wheel.py) moves sideways past a wheel turned 28° to the eye. Its two plates rotate 5° per step. A yaw correction does nothing here. A single hub shift helps one plate and hurts the other in the Bayer test. We call the plates east and west by their **starting** positions.

| Grid | Bayer east | Bayer west | Diagonal east | Diagonal west |
| --- | ---: | ---: | ---: | ---: |
| Screen or pan | 40.96% | 44.10% | 42.29% | 50.69% |
| Follow hub | 43.54% | 43.05% | 40.09% | 41.78% |
| Follow each plate | 36.61% | 37.47% | 29.79% | 31.97% |

Even the best row changes many matched dots as the plate rotates. Stop the spin and the Bayer east result reverses. The screen holds it to 12.50% while its own center shift gives 26.30%. [All wheel rows](wheel.tsv)

## Replay

Open [index.html](index.html) directly or use a link like [the Korean edition](https://dlcksghl159.github.io/realism-lab/shuttle/?lang=ko). The selector keeps the current pose. Focus the print and use the arrows, Space and Home. Playback starts on request, advances once and stops. Reduced motion lowers the requested rate from five to two frames per second. The slow inspection pace still includes high-contrast changes. Use single steps to avoid continuous motion.

From the repository root, run the first command with Python 3.10+ and the standard library. The optional second command uses the repository’s Playwright and Chromium. Both checks run offline and leave the study files unchanged.

```sh
python -B -S studies/shuttle/check.py
node studies/shuttle/verify.mjs
```

[Source A1](../origins/artists.md) · [Earlier palette test](../palette-motion/) · [Exact sampling, limits and browser checks](method.md)

Original code [MIT](../../LICENSE). Original art, observations and writing [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Realism Lab. External work retains its own terms.
