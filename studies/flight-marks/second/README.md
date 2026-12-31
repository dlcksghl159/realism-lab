# What survives at 24 Hz?

**Try a trail when a straight throw may reappear for only one frame. Keep its duration stable. After a turn, give the player a second look at the leading edge.** A rebound can leave a perfectly tidy trail that suggests a catch hundreds of milliseconds late.

This is the reserved run of the [published plan](../before.md), using the [frozen first run and readers](https://github.com/dlcksghl159/realism-lab/tree/412ca7c6ffa6b409841e48cf028a4c4454f222e3/studies/flight-marks). The test measures information a program can recover from pixels. We have no human timing, speed or preference results.

## The planned decision holds

All [28 comparisons](decision.tsv) meet the stated budgets at ±25 ms. The rule earns a **player trial**. It gives no reason to prefer five strokes over two. The reader uses their shared outer edge.

We held the final gap at 3.25 radii, used incoming speeds of 12 and 16 radii per second and kept a straight throw or a reversal 45 ms before the final pose. Each count below is out of 32, combining two speeds, two sizes, both directions and four pixel offsets. An absent prediction counts as a miss.

| View | Path | Available | Bare Fit | Bare Rim | Five with ink | Cut with ink |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2D | Straight | 40 ms | 0 | 0 | 32 | 32 |
| 2D | Straight | 120 ms | 32 | 32 | 32 | 32 |
| 2D | Turn | 40 ms | 0 | 0 | 0 | 0 |
| 2D | Turn | 120 ms | 0 | 32 | 32 | 26 |
| Perspective | Straight | 40 ms | 0 | 0 | 32 | 32 |
| Perspective | Straight | 120 ms | 30 | 32 | 32 | 32 |
| Perspective | Turn | 40 ms | 0 | 0 | 0 | 0 |
| Perspective | Turn | 120 ms | 0 | 22 | 22 | 22 |

- On brief straight throws the required gain over both bare readers was five percentage points in each view. The smallest first-run gain was 21.875 points. Every second-run gain was 100 points.
- On longer straight views the allowed loss was two points. Five tied Rim in both runs. Against Fit it tied in 2D and gained 6.25 points in perspective here.
- On every rebound comparison Five tied Rim, inside the two-point loss limit. **The brief tie hides two different failures.** Rim always abstained. Five always supplied a time and missed by an average of 293 ms late in 2D and 324 ms late in perspective. Even ±40 ms saved none.

### Why such a big gain and such a bad miss?

At 24 Hz the preceding frame is 41.67 ms old. A 40 ms window leaves just one pose at this alignment. Both bare readers abstain on every brief trial. The two arrival times are 270.83 and 203.13 ms. Each bare pair has identical pixels and disjoint ±25 ms windows. Even a rule that guessed from a single bare picture could catch at most one per balanced pair. No brief cases have a prediction from both Five and Bare.

On a straight flight, trail extent measures 100 ms of progress. On the turn the farthest point is just 45 ms old. The earlier path stays within the return span, so no ink sticks out ahead to warn the reader. Treating 45 ms of progress as 100 ms makes speed look like 45% of its value to the algorithm. Reset leaves that same span. With three poses inside 120 ms, the reader rejects the ink on every turn and uses the recent rim.

Two, Solid and Reset all match Five on catches. Cut removes about a quarter of the felt pixels. On the longer turns it costs six catches at half size in 2D. The perspective tie combines a gain of four at full size with a loss of four at half size. The [paired comparisons](pairs.tsv) also show the tighter ±15 ms and wider ±40 ms windows. The main decision remains about Five.

## Exploratory check after scoring

![A 24 Hz trail can represent 83.3, 100 or 125 ms. Telling the reader the duration restores most straight catches. An earlier pose helps on a turn.](duration.svg)

**A 100 ms trail spans 2.4 frame intervals.** We drew Five for the two adjacent whole intervals of history, 83.33 and 125 ms, with the same final pose and contact. At the 40 ms glimpse a reader still assuming 100 ms fell from 64 of 64 straight catches to 2 and 0 respectively. Giving it the actual duration restored 60 of 64 in each case. For a straight throw, estimated time scales approximately as assumed duration divided by drawn duration. The game can interpolate the trail endpoint at a fixed age and check it after a dropped frame.

Knowing the duration alone rescued no brief rebounds. Moving the cover from 40 to 42 ms exposed a second pose at this alignment. Both poses then fell after the turn. Rim caught 54 of 64 rebounds. That single extra view also let Fit catch 60 of 64. The useful control is whether an additional post-turn pose appears. A two-millisecond change will often leave the same frames on screen.

These [additional cases](age.tsv) reuse the same throws and stay outside the decision. They model an ideal continuous sweep over the stated duration. A renderer connecting sparse samples can also skip the turning point. A moving camera, blurred edges and partial cover remain open.

## Reproduce offline

Run from this directory with Node 22 and Python 3.10 or later.

```sh
node run.mjs --check
node age.mjs --check
node picture.mjs --check
python -S -B check.py
```

The [reserved run](run.mjs) uses the original ray and polygon checks on 2,304 rendered frames and 1,536 sets of three readings. Run it with `--rows` for every matched outcome. The 768 final frames contain 544 distinct pictures. [Totals](totals.tsv) include errors and abstentions. [Sizes](rates.tsv), [rejection reasons](reasons.tsv) and [edge counts](edges.tsv) retain the original breakdowns.

The [independent calculation](check.py) uses angular tangents, numerical inversion and intersections of pixel limits. It checks the reserved scores, all decision margins and the exploratory ages without invoking Node. The [age experiment](age.mjs) rescales time inside the drawing only and checks that the felt edge stays fixed. Each Node command accepts `--write` to regenerate its own files in this directory.
