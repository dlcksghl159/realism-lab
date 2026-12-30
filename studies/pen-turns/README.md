# How to keep a drawn gesture on cue

A tutorial pen traces an oval seal in one second. At 250 ms the tip should touch the small cross. A 2D preview gets it right. On a board turned 60° away from the camera, the same speed rule applied in screen space brings the pen there **60.52 ms early**. Turn the board the other way and it arrives just as late.

![Panel timing puts the pen at the mark at 250 ms. On an identical board, the pen timed by projected curvature has already passed the mark. Hollow dots show the positions at 24 Hz.](cue.svg)

[Try the replay](https://dlcksghl159.github.io/realism-lab/pen/) or [download the English study](replay.html) to run it locally. In the [nine-language version](https://dlcksghl159.github.io/realism-lab/pen/#en/60/250/1/1/0/1/0), select either arrival time to freeze both pens. Reverse the angle and do it again. In the English study, step from 4 to 5 to see pen B pass the mark. Step to 6 for pen A.

[See the ink](https://dlcksghl159.github.io/realism-lab/pen/#en/60/625/1/1/1/1/0) magnifies one missing update. Pen A skips the sample at 500 ms. Compare the straight segment from 11/24 to 13/24 seconds with a curve drawn using extra vertices. At +60° the largest gap from the smooth reference over **this interval** falls from 12.16 to 0.19 px at the measurement scale. The two endpoints and the pen’s clock stay fixed.

## Which speed belongs to the pen?

In [drawing experiments by Lacquaniti, Terzuolo and Viviani](https://www.sciencedirect.com/science/article/pii/0001691883900276), pens often slowed in tighter turns. One [approximation on ellipses](https://pmc.ncbi.nlm.nih.gov/articles/PMC4517202/) sets travel speed proportional to curvature raised to −1/3. With eight times the curvature, travel speed halves. We tried that rule on the board and again on its image. A mechanical scan at constant projected speed provides a third comparison.

An observer can judge a varying speed as uniform, as [Viviani and Stucchi](https://pubmed.ncbi.nlm.nih.gov/1500865/) found. [Casile and colleagues, Figure S2](https://www.compsens.uni-tuebingen.de/compsens/files/publications/twothirds_prefin.pdf#page=32) separately asked six people about naturalness in avatar arm motion. Strongly reversing the usual speed relation hurt ratings there. Neither experiment ranks these cursors. Our [source notes](sources.md) cover the different questions and limits.

| Timing rule | Flat cue | +60° cue | −60° cue | Fastest / slowest projected speed at +60° |
| --- | ---: | ---: | ---: | ---: |
| Panel curvature | 250.00 ms | 250.00 ms | 250.00 ms | 3.26 |
| Screen curvature | 250.00 ms | 189.48 ms | 310.52 ms | 1.90 |
| Constant screen speed | 250.00 ms | 173.90 ms | 326.10 ms | 1.00 |

**A hand with a timed contact** needs the authored motion on the board. At either tilt, both screen rules miss our one-frame allowance at 60 Hz. Simply squeezing the flat preview horizontally by half leaves the two curvature clocks identical. Perspective gives more time to parts of the drawing near the camera. The [calculation](method.md#change-the-view) predicts the shift from depth alone.

**A scan that should cover the same number of pixels each second** can use constant screen speed. Build the distance lookup after projection. Expect any attached hand to change pace if you drive it from this lookup.

We also tried a [spiral](clock.tsv) with the camera at −43°. The two curvature clocks now agree within **0.90 ms at the test mark**, yet differ by **44.67 ms** elsewhere. The example mark is a quarter of the way through the angle range on each path. Check every contact that matters.

## How a perfect fit can fool you

![Four equal-time samples give identical diamonds for constant speed and panel timing. Two additional positions at 625 ms differ. The fitted exponent from constant-speed samples drops from one third at four keys to 0.015 at sixty.](alias.svg)

On the flat oval every quadrant has the same length. At 0, 250, 500 and 750 ms both motions therefore land on the same axes. Estimating speed and curvature from those four keys gives **the expected one-third exponent and R² = 1 for both**, even though one travels at constant speed. There are only two distinct curvature estimates. Connecting the keys cuts 32.52 px into the curve.

Shift the schedule by half a step and the slope becomes undefined. Keep the original start and take 60 samples. The [estimated exponent](fit.tsv) is now 0.0148 for constant speed and 0.3333 for the panel pen. [Fraser, Di Luca and Cook](https://pmc.ncbi.nlm.nih.gov/articles/PMC11968483/) found estimator problems even with synthetic paths. Our [four-key example](method.md#check-the-fit) needs no noise or filter.

A second trap survives dense sampling. Playing an ellipse at uniform angle exactly reproduces panel timing. Change the parameter while keeping the drawing fixed and [raw playback](warp.tsv) can move the tip **179.50 px** here. Including distance traveled per parameter step in the timing integral removes that drift.

## Draw the ink between updates

At +60° and 24 Hz, connecting successive tip positions with straight lines missed our 0.5 px target on **every panel interval**. The [largest gap](frames.tsv) was about 2.93 px. Switching to screen curvature cut it to about 1.40 px and moved the cue. Skipping the middle panel update raised the panel gap to about 12.16 px.

**Keep the tip times. Add points to the ink.** In this view 56 segments at suitable angles on the projected ellipse met the budget across all 24 intervals. The same budget with a conservative bound in board coordinates used 144. [Changing the view](method.md#spend-vertices) also changed which of two image methods used fewer edges after a skipped update. These counts measure geometry. We did not time a renderer.

From this directory, run this example with Python 3.10+.

```python
from strokes import Stroke, TICKS, crossed
from ink import ImageOval

seal = Stroke("oval", "far")             # +60 degrees
outline = ImageOval(seal)
marks = (TICKS // 4,)                    # authored at 250 ms
last, angle = 0, 0.0
edges = 0
for step in range(1, 25):
    now = step * TICKS // 24
    q, board, tip = seal.sample(now / TICKS, "panel")
    points = outline.ink(angle, q)
    edges += len(points) - 1
    for index in crossed(marks, last, now):
        print("mark", index, "on step", step)
    last, angle = now, q
print(edges, "ink segments")
```

Expect mark 0 on step 6 and 56 segments. Use `board` in meters for the 3D contact. For a 2D overlay, try `"flat"` and draw `tip` and `points` relative to the screen origin of the board center. These are complex pairs with X in `.real` and up in `.imag`. Negate the latter for downward Y. The [event check](method.md#keep-the-authored-tick) shows why we store the cue separately.

## Inflections and stops need their own treatment

![The midpoint of an S curve sits on its chord while the greatest gap reaches 41.31 px. Missing the held corner between two straight legs costs 10.13 px for constant leg speeds and 0.174 px for eased ones.](counter.svg)

- **A smooth S.** The pure curvature rule asks for infinite speed at the straightest point. [Mixing the timing integrals](method.md#handle-a-bend-or-a-stop) equally with constant travel bounds speed at twice the mean. Test each side of the inflection. In [one interrupted 24 Hz interval](bend.tsv) the parameter midpoint missed the chord by 0.486 px, yet another point missed by over 0.555 px.
- **An intentional stop.** Split the stroke at the corner and give the hold its own times. In [7 of 24 schedules](corner.tsv) no update landed in a 40 ms hold. Easing each leg reduced the shortcut in the example above. Inserting the corner into the ink removed it entirely. Neither change displays a missing pose.

## Check the measurements

Run `python -B -S studies/pen-turns/check.py` from the repository root. It checks 1,371 rows, the diagrams and the replay data offline without writing files. See the [initial plan](plan.md), [follow-up](follow-up.md) and [methods](method.md). All paths are synthetic. The camera stays fixed during each stroke. We measured projected centerlines before rasterization. Viewer preferences, display timing, input latency and full-body motion remain untested.

Realism Lab contributors. Original writing, diagrams and measurements under [CC BY 4.0](../../ATTRIBUTION.md). [Code under MIT](../../LICENSE).
