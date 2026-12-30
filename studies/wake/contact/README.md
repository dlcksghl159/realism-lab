# Can moving the camera change the water under the buoy?

Freeze the buoy, clock and waves. Change only the view. With Wake’s early distance filter restored, the water at one world point moved **3.38 mm**. Increasing the nominal density from 15 to 64 cells per metre made that movement slightly larger, **3.51 mm**. Keeping the short waves intact near the buoy eliminated the measured change on both grids.

![At 4.20 s the front and oblique views disagree on the pilot grids. The repaired strip gives identical readings for both eyes, with a height error of 0.58 mm on the coarse grid and 0.04 mm on the fine grid.](eyes.svg)

[Front view](https://dlcksghl159.github.io/realism-lab/wake/#en&test=camera&rate=120&s=90&cross=60&t=4.2) · [Oblique view](https://dlcksghl159.github.io/realism-lab/wake/#en&test=camera&rate=120&s=90&cross=60&t=4.2&azimuth=-1.37&elevation=0.49&distance=6.7) · [Measurements](cases.tsv) · [Replay](#replay)

Both links open the **current** scene. The framing adapts to your window. For the chart we used the 1,152 × 728 lens settings and a point 34 cm along world X from the buoy center. We picked the largest change between eyes within the player controls after the sweep. It occurred at the same point on both grids in the shared series. The hull can hide that point. We measured the triangle in world coordinates, before shading or occlusion.

## Check the view before adding triangles

A [smooth wave query](../../ripples/inverse.md) answers the simulation’s question about height at a horizontal location. The renderer joins displaced vertices with triangles. There are two opportunities for disagreement.

1. **A vertex can land in the wrong place.** Our pilot [vertex shader](../../../web/wake/water.vert.glsl) reduced short waves with distance to the eye. The CPU kept them. The same grid label produced different positions as the camera moved.
2. **A triangle can miss the curved surface between accurate vertices.** Keep the waves identical. Increase density or move the grid boundary and measure again at the same world point.

The repair protects a strip in the original wave coordinates. It leaves distance filtering available farther away. At the two recorded eyes, the pilot changed height at all **1,440** crossing-wave probes on both grids. It changed none of the **864** single-wave probes. The protected strip showed zero eye changes at the stored precision across the entire sweep.

## How much error remained?

The [plan](../contact.md) set a maximum of 5 mm on the lightweight grid and 1 mm on the detailed one. A probe fails if either camera exceeds its limit. Each row covers 2,304 probes. Heights and changes are in millimetres.

| Captured series | Nominal cells/m | Pilot peak | Strip peak | Pilot failures | Strip failures |
| --- | ---: | ---: | ---: | ---: | ---: |
| Shared | 15 | 9.424 | 4.312 | 154 | 0 |
| Shared | 64 | 6.626 | 0.281 | 1,238 | 0 |
| Software requested | 15 | 9.438 | 4.326 | 156 | 0 |
| Software requested | 64 | 6.614 | 0.303 | 1,237 | 0 |

Three [browser records](builds.tsv) gave identical numbers and share one series. The other Chromium launch requested software rendering. The records identify versions and launch settings only. These are paired measurements on a scripted route.

**Use the same limit when comparing grids.** At 1 mm the shared pilot failed 1,250 probes at 15 cells/m and 1,238 at 64. After the repair those counts fell to 61 and zero. Even with the smooth wave evaluated at each vertex, joining the vertices with flat faces [reproduces the same 61 coarse misses](model.tsv).

**Choose the footprint deliberately.** Across all angles the shared strip peaked at only 1.243 and 0.071 mm along the centerline. Including the sides but restricting the test to the player controls gave peaks of 3.740 and 0.243 mm. The [score table](scores.tsv) keeps these overlapping groups separate.

## Separate a dolly from an orbit

The recorded move changed radius, yaw and elevation together. Their effects can oppose one another. In a [separate mathematical replay](method.md#isolate-the-camera-input), we held the projection settings and aim point fixed. At one center sample, increasing only the radius changed the detailed pilot surface by **4.207 mm**. Changing only the angles moved it **2.191 mm** the other way. Changing both produced **0.317 mm**, also observed in the capture. The response is nonlinear.

To diagnose a similar shot, try three independent controls. Change the field of view with a fixed eye, move along the viewing axis, then orbit at fixed radius. Log the eye and the world-space vertices. A shader using horizontal eye distance can respond even when a stationary player sees the same target at screen center.

## Where should the grid stay dense?

![At 2.20 s a point at world X 1.930 m comes from wave label 2.506 m. The intervals holding that label are 147.42 mm wide on the coarse grid and 35.83 mm on the detailed grid.](cells.svg)

The [grid](../../../web/wake/renderer.mjs) widens outside ±2 m in its original coordinates. Of 2,304 probes, **160** had smooth surface labels outside this core, including **75** for points still inside ±2 m in world X. In the shared series those 160 account for 30 of the coarse strip’s 61 misses over 1 mm. At the largest miss the world coordinate was 2.036 m, the label was 2.560 m and the label interval was 147.42 mm wide. The figure shows the next sampled time.

Protect the range of labels that can arrive under the object. Add the [maximum horizontal wave travel](method.md#could-a-different-part-of-the-grid-reach-the-same-line) to the swept footprint, then include the supporting vertices. Keep the same diagonal as the draw. Reversing it in the [coarse model](model.tsv) changed the predicted height by as much as 1.714 mm and raised the count over 1 mm from 61 to 147.

A single improved frame can also mislead. At 7.867 s the repair **increased** one coarse miss from 0.040 to 0.494 mm. The old errors partly canceled. The repaired height stayed put across views. [Paired changes](paired.tsv) retain the exceptions.

If you track vertex errors, keep the triangle ID too. Crossing an edge can [change the worst vertex](method.md#a-jump-in-the-vertex-metric) even while the surface height stays continuous.

## Replay

From the repository root with Python 3.10 or newer, this reads the [archived distances](readings.tsv.gz), independently rebuilds the geometry and checks the tables and figures. It needs no browser, network or installed packages.

```sh
python -B -S studies/wake/contact/check.py
```

[How we tested the actual mesh](method.md) · [Audit questions](audit.md) · [Source check](mesh.mjs)

The original 2D cut used a 1,152 × 728 drawing buffer and two-pixel chords. Its peak was 0.288 mm. Two pixels spanned 7.39 mm there and 19.13 mm at 320 × 285. A [phone-sized counterexample](../chords.md) led to a [separate refinement test](../refine.md). The 3D grid stayed the same. These samples give no guarantee between tested poses and make no claim about visible thresholds, hull forces or frame time.
