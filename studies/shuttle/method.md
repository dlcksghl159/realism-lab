# Which pixel did the thread pass?

[Read the result](README.md) · [Original plan](plan.md) · [Second tile](second-pass.md) · [Interval check](interval-plan.md)

## Starting points

- [Lucas Pope’s November production notes](https://dukope.com/devlogs/obra-dinn/tig-32/) compare a moving threshold pattern, an offset based on camera rotation and a spherical lookup. The section on motion warping describes a largely static world. We kept the simple offset and gave one object its own motion. The [later artist account](https://blog.playstation.com/archive/2019/10/17/lucas-pope-on-return-of-the-obra-dinns-art-style/) explains the visual motivation. Those display choices combined several changes.
- [4kbomb’s production test](https://welshrich.itch.io/by-safe-hand/devlog/1791439/why-my-game-uses-the-dither-that-looks-worst-in-a-screenshot) shows the value of a fixed camera and a changed-pixel image under moving light. Here the two measured paints keep their input shades. We vary how their dots travel. [Bénard and colleagues](https://graphics.cs.kuleuven.be/publications/BLVLDT10DNPCS/) describe the competing goals of page appearance and motion in the scene.
- [HARU’s Japanese weaving notes](https://www.applepie.gr.jp/haru/ori-oru.html) describe the tapered shuttle, the hollow for a bobbin and the thread supply. [Tokyo University of Agriculture and Technology’s museum sheet](https://web.tuat.ac.jp/~museum/old/CONTENTS/2010/teori/6genri.pdf) separates opening the warp, passing the weft and beating it into place. This print takes one pass through an already opened shed. The cutaway, two pegs and crossing distances are our own. The thread curve and turning bobbin suggest the feed. We do not solve tension, contact or take-up.
- The [pixel guide](../../skills/realism-lab/references/pixels.md) asks which grid to follow. The [temporal guide](../../skills/realism-lab/references/temporal.md) suggests an unchanged replay. The prior [race](../palette-motion/method.md) could bring the two paints closer together. This print keeps the full black-to-white jump, adds a second moving owner and changes the visibility of each patch.

The production reports supplied questions. All measurements here use new geometry and new inputs. No game frames, third-party art, motion captures or player responses were used.

## From the loom to the page

The page is 416 × 240. X points right and Y down. Put the eye at the origin and look toward positive Z. The image center is (208, 120). At field of view F in radians, set focal length `f = 208 / tan(F/2)`. For a world point `(X,Y,Z)` and yaw `a`, use

```text
depth = X sin a + Z cos a
u = 208 + f (X cos a − Z sin a) / depth
v = 120 + f Y / depth
```

At a front plane of depth `Z = d f`, put the design point `(x,y)` at `(d x,d y,d f)`. The [renderer](print.js) stores Z in focal lengths. The far peg is at d = 1.18, the rail at 1.24, the shuttle at 1 and the near peg at 0.82. The wood has side faces, the bobbin has a cylindrical surface and the woven section recedes toward the back beam. We use an authored drawing order and projected polygons. The rail, body and near post have a fixed depth order. This order would need testing again under eye translation.

The [art](loom.js) moves the shuttle by `−20 + speed × (frame − 20)` along X. With speed 5 the nose passes the peg axes on frames 10 and 24. At speed 4 the first crossing lies between frames 7 and 8 and the second lands on 25. The pinhole projection preserves their order through this turn. Those crossings concern the silhouette at X = 70 on the boat. The inlay is behind that point.

A key control follows directly from the formula. For a turn about the eye, points with the same bearing project to the same horizontal position at any depth. At the image center a one-step turn shifts a stationary point by about 0.89 pixels here. Farther toward a margin the shift increases. A one-pixel grid shift approximates that motion. The flat mode moves the central projection rigidly by one pixel per step.

## Count only the paint that can be followed

[Python](loom.py) intersects the ray through each pixel center with a design plane. Its independent visibility rules inspect the middle band of the hull, where the boat covers a half-width of `70 − |y|`. The near post occupies X from 65 up to 75, starting at Y = 1. The two paint rectangles are specified in the [plan](plan.md). Use left-inclusive, right-exclusive coverage. The [browser](meter.js) reads the label of the last drawn material at each pixel.

For each current winning sample, take its exact local point to the previous pose. The containing previous pixel is `floor(u), floor(v)`. Exclude a point hidden at its old continuous position. If visible there but the containing pixel samples another material, record an edge miss. All other samples are directed matches. Count once per current sample, including when several share one predecessor. This weighting differs from the bidirectional count in the race. A separate count checks identical screen addresses with the same winning paint in both poses.

For the 64° turn at five units we tracked 106,602 rail samples, excluded 2,472 newly visible points and lost 100 at sampled edges. The nose had 6,802 matches, 68 newly visible points and 40 edge misses. The fixed-address denominators were 106,466 and 5,324. These are repeated observations on shared geometry. They do not give independent trials.

The first magnifier aligned two crops by rounding each center. That can move a crop by an extra pixel even when every matched point has a different displacement. The viewer now projects the current 16 × 8 crop back point by point. In the changed-dot display, a white dot means an actual registered switch on the monitored paint. Unmatched dots are black. A foreground post may cover part of the normal crop. The percentages use the full labeled area.

## Why every shift has the same pooled shade error

At one sample with white count `q`, compare the requested count with a rank from 0 to 15. White means `rank < q`. [The counter](samples.py) carries a 16-bit mask per sample, one bit for each origin. An exclusive OR followed by a population count gives the number of origins that switch ink. Sum those counts before dividing by 16 times the match count.

Measure local shade on each complete 7 × 5 patch. Its target is `35 q / 16` white dots. Pool squared departure in white dots over the intact patches and origins, then take the square root. A rigid integer shift permutes the 16 origins of every complete patch. Its pooled error must be unchanged. On the single displayed origin there is no such guarantee. The first print can place 8 to 14 whites in the rail window. The diagonal tile gives 9 to 13. [Windows](windows.tsv) includes the rotated and wider patches.

The flat-field comparison prompted the second tile. We could anticipate its one-column exchange count before testing. It is a directed response to the failed first pass. Its apparent win depends on the allowance. A change of one percentage point in the tip budget can reverse the choice. Neither tile was tuned on the wheel.

## Read the records

[Original](passes.tsv), [diagonal](diagonal.tsv) and [wheel](wheel.tsv) share the following fields after the shot identifiers.

| Field | Interpretation |
| --- | --- |
| matches, hidden, edge | Tracked denominator and excluded current samples |
| common | Denominator at identical screen positions |
| object0, object16 | Percent changed at tracked points, displayed origin or all origins |
| screen0, screen16 | Percent changed at fixed pixels, same two origin sets |
| windows, partial | Complete shade patches and ones touching other material |
| rms0, rms16 | White-dot count error at the displayed origin or all origins |
| worst_at, worst16 | First frame reaching the largest transition rate and that rate in percent across origins |

[Decisions](choices.tsv) applies the [stated costs](plan.md). The standard rule tries the uniform offset first. A tie saves the per-object label. A row marked `none` fails the shade requirement even without motion. Each sensitivity column changes one limit. [Intervals](intervals.tsv) uses direct endpoint matches across several gaps. A covered point can become visible again within such a gap. Neither endpoint count certifies uninterrupted visibility.

The [wheel](wheel.py) uses a true lateral camera move. Relative to the image center, the hub starts at X = 140. For wheel-plane coordinates `(a,b)`, rotate by the current spin to `(s,t)`. With tilt `g = 28°`, step n and a 64° lens, use

```text
D = 1 − s sin g / f
u = 208 + (140 − 1.5 n + s cos g) / D
v = 120 + t / D
```

Inversion gives material correspondences on the turning face. The [cut strip](canal.py) shows poses 0, 12 and 24 with a fixed Bayer screen grid. The two spotted plates are the measured geometry. The mill, teeth and water are for orientation. The eye translates with no yaw, so the camera-angle correction is exactly zero. Following a plate uses both horizontal and vertical offsets.

## Reproduction limits

[check.py](check.py) replays the tables and verifies the waterwheel strip. Its optional `--frames` output carries the exact surviving spans, changes and visible white counts for the interactive settings. [verify.mjs](verify.mjs) compares those with the independently projected drawing over 246 poses and 1,476 combinations of pose, tile and grid. It also checks unchanged seeks, the actual black and white canvas bytes, the preview, changed-dot crops, keyboard controls, delayed playback and the reduced-motion setting. The optional `--preview` flag writes a 2× nearest-neighbor print of the initial canvas.

We checked headless Chromium 145 at widths 320, 390, 768, 980, 1150 and 1440 CSS pixels with 100% and 200% root text in nine languages. Touch was simulated. The software image has two exact colors. CSS scaling, panel response, viewing distance, attention and comfort need separate observation. The demonstration is an inspection tool. Its pace and geometry costs do not establish a game’s frame budget.
