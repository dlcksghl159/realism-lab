# Where a loop gives itself away

[Inspect the orchard](https://dlcksghl159.github.io/realism-lab/line/?tour=apples) · [Watch the stream](https://dlcksghl159.github.io/realism-lab/line/?tour=bridge) · [Use the method in your game](../../skills/realism-lab/references/temporal.md#close-a-loop)

No. 27 returns to its starting point every 24 seconds. The mill wheel completes two turns. Each steam parcel has a matching emission one lap earlier. What happens to the wind in the tree, the texture inside a puff and the eddies below the bridge?

## Count the changes

[First plan](cycle-plan.md) · [Second plan](cycle-precision-plan.md) · [GPU harness](cycle-stage.js) · [Full test](cycle.mjs) · [New offsets](cycle-precision.mjs)

The test evaluates the same moment in two laps without wrapping the clock. Each pair uses one exposure of the game on a 960 × 540 canvas. A pixel counts when at least one of its final RGB bytes differs by 8 or more. Eight views, six offsets and 518,400 pixels give 24,883,200 comparisons per row. An identical repeat at time zero had peak difference zero in every view. The main capture used Chromium and ANGLE on a GeForce RTX 4060 with D3D11.

| What advances by 24 seconds | Free rates | Additive correction | Final phase |
| --- | ---: | ---: | ---: |
| Effects with pose and history held | 2,249,384 | 178 | 0 |
| Whole scene including pose and history | 2,249,384 | 178 | 0 |
| Whole scene, smaller models | 1,653,634 | 85 | 0 |

The uncorrected apple trees were the worst in the first row, with 838,005 marked samples across six pairs. A single image reached 140,668. The additive correction reduced the latter to 18. Final phases brought the mean absolute peak channel difference across all samples to zero on this run. At 60 Hz, the last frame then differed from the first by **886,528 pixels across eight views**, exactly as many as an ordinary step at the same time. A moving subject should still move. With the camera and train fixed and steam removed, two seconds of material animation changed 58,027 pixels at the bridge and 107,963 at the apple trees.

Repeating the six-offset study with SwiftShader gave 2,253,579, 189 and 0 for each of the first two rows. With the smaller models it gave 1,664,808, 96 and 0. The last step on the full scene changed 923,711 pixels for both the wrap and the ordinary step. These totals count repeat observations at the same screen coordinates.

The first build counted 2,249,386 and 179 in the first two columns. A new shader, sample order, GPU or driver can move a few values around a threshold. Use the acceptance criteria in the two plans to check a new run. Exact equality on one machine is not a guarantee for another.

## Fix the final coordinate

The [wind](../../web/line/finish.vert.glsl) had a primary phase that grew by 2.13 radians per second. A second sine took 0.39 times the first angle plus another 0.36 radians per second. Closing only the primary phase leaves the second open. Work out the combined rate first, here 1.1907 radians per second. Choose the nearest integer number of turns in one lap. Repeat this for the three wind phases, two wake phases, two layers of drifting water and three scales of volume noise in steam.

For slow lateral drift, rounding to zero would freeze the motion. Here a small sine keeps the starting velocity and lets the lateral movement reverse. The stream still runs downstream. Never use that reversal on a belt that must move in one direction. Change the repeat distance or let the belt run freely.

Our first implementation added the difference between desired and free phases in the shader. This worked well at 24 seconds. The two large numbers still lost precision. The [second implementation](../../web/line/cycles.mjs) works in double precision and sends each final coordinate to the shader within half a turn of the origin. Reduce the number of **turns** before multiplying by the approximate value of 2π.

We learned that last part at 1.5 seconds. Reducing an angle in radians gave −π here and almost +π after 256 laps. The two floats took different paths through the leaf displacement. Two pixels out of 21,178,368 crossed the threshold. After doing the reduction in turns the two times sent exactly the same phase. We added that failure to the [boundary tests](../../tests/periodic.mjs), which include 316 half-period crossings and 61,440 other sample times.

| New camera samples, 766 × 432 | Additive correction | Final phase | Worst pair, additive → final |
| --- | ---: | ---: | ---: |
| One lap later | 148 | 0 | 13 → 0 |
| 256 laps later | 7,541 | 0 | 499 → 0 |

Each row has eight offsets across eight views. We sampled the later times directly. No wall-clock session was needed to reach the 6,144-second offset. The new sample set served to discover the ±π problem, so the last change has been checked against known cases.

## When the player changes speed

In the yard the steam generator asks where the chimney was at birth. Applying today’s speed to the entire lookback window moves the source of an old puff. Completing a trip and immediately replacing the moving engine with a parked one has a similar effect.

[Dispatch](../../web/line/dispatch.mjs) now retains the previous second of movement in segments. Within a segment the animation speed is constant. A rate change starts a segment at the old playhead. A pause leaves both clocks alone. After a normal arrival the old segments expire with the steam. Undo, skip and changing jobs discard the trail. The record is transient and carries no authority over the puzzle.

[The stress test](trail.mjs) replays all 61 transfers in the shortest routes. It pauses and switches speed every 47 simulation ticks at 96 Hz. It saves actual chimney positions at 24 Hz, then queries every birth younger than a second. Across 338,976 lookbacks and 281 changes, the original shortcut misplaced 245,319 positions by more than 0.1 mm on the model. The segmented query misplaced none at that threshold. The largest discrepancy fell from 854.11 mm to below 0.000001 mm. These are positions at potential births. Some parcels have already faded, especially at high speed. The test does not estimate how often someone would see a pop.

## Reproduce

Use the [browser build prerequisites](README.md) and the published resources in `docs/line/gear/`. The checks do not need a local HTTP server. The browser tests write per-view results to `.local/line/loops/`. Use `--stills` with the first GPU run for both sides of the boundary. Without `--device` the GPU tests use SwiftShader and may take tens of minutes.

```sh
node tests/periodic.mjs
node studies/line/trail.mjs
node studies/line/cycle.mjs --device --stills
node studies/line/cycle-precision.mjs --device
```

## Further tests

- [Directional flow](https://catlikecoding.com/unity/tutorials/flow/directional-flow/) uses a local direction to orient detail. If you rotate the samples, check the direction of the slopes as well.
- [Texture distortion](https://catlikecoding.com/unity/tutorials/flow/texture-distortion/) shows how offset phases can hide a reset. Inspect changes in apparent repetition when the two halves of the blend look alike.
- [Tiling simplex noise and flow noise](https://www.jcgt.org/published/0011/01/02/paper-lowres.pdf#page=2) gives a route to periodic procedural fields with gradients. A continuous value alone can still leave a seam in the lighting.
