# Both cameras see it. Does the shared screen?

Put a ring, a square and a diamond on three layers of a moving map. Each camera draws all three. Keep the left half of A and the right half of B. **The ring disappears. The diamond appears twice.** The square stays exactly where it belongs.

![At the center of the map, A projects the three signals to 24, 0 and −24 pixels. B reverses those positions. A hard cut drops the ring and doubles the diamond. The graph shows three places where the narrow cubic camera draws the same diamond.](signals.svg)

This is a synthetic test of a deliberate camera transition. Two players are moving apart. For part of the transition the artist still wants one continuous picture, with each camera's own view beyond the join. We use a 2D scrolling chart and a matched 3D scene with three depths. The two constructions produce the same displacements. No game footage, player observations or device timings enter the result.

[Camera and HUD math](math.md) · [Results and controls](results.md) · [Pixel sampling](sampling.md) · [How we chose the question](selection.md) · [Reproduce](#reproduce)

## Start with the intended picture

| During this part of the transition | Check |
| --- | --- |
| One camera rendered in tiles | Reassemble the tiles and compare against the full image. A common pose and complementary windows into a larger projection can suffice. Three.js offers these windows for [perspective](https://threejs.org/docs/pages/PerspectiveCamera.html) and [orthographic](https://threejs.org/docs/pages/OrthographicCamera.html) cameras through `setViewOffset`. |
| One picture made from separating cameras | Follow each intended landmark all the way across the join. Count its projected centers, check the HUD against the displayed position and measure coverage after sampling. |
| Two independent views | Check the requested recipients. Draw once for each intended view. Switch their sides and check again. [Team T3A's Japanese example](https://www.t3a.jp/blog/app-develop/camera-split/) shows two camera rectangles. [Flax](https://docs.flaxengine.com/manual/graphics/cameras/split-screen.html) also assigns UI canvases per view. |

Those last two cases require different tests. [Larian's release notes](https://baldursgate3.game/news/patch-7-now-live_121) describe a quest marker missing for a second player joining after a journal update. [Spike Chunsoft's later notes in Japanese](https://www.spike-chunsoft.co.jp/update/44740/) record an effect appearing on both sides for one player's level change. The reports motivate checking who should see a cue. They do not identify a projection fault.

## Three tests for one continuous picture

1. **Move off the alignment plane.** The cameras agree exactly at 3 m, or scroll factor 1. Cross the seam at 2 m and 6 m too. Over 161 positions on each layer the cut lost 48 near centers and repeated 48 far centers. Fading two colors left two faint rings at the middle. [Count the copies](results.md#where-the-centers-go)
2. **Check the steepest part of the camera change.** A linear transition spanning 30 px on each side kept one center. A cubic with smoother ends and the same width drew the diamond three times. Here a half-width of 48 px for linear or 72 px for cubic also meets our chosen limit on local distortion. Measure the largest displacement at the depths that matter to the shot. [Choose a width](math.md#how-wide-is-wide-enough)
3. **Project through the final view.** The right camera's share depends on the output pixel. Blending the two HUD positions once, using the original map position as the blend coordinate, missed by up to 12 px for the wider linear join. [Place the pin](math.md#place-the-pin)

**If the width is fixed**, try easing only the ends of a linear camera move. At a 30 px shift the [fixed-width follow-up](edges.md) meets both the distortion limit and a smooth endpoint requirement. At 36 px no continuously eased ramp can meet both in the space available.

For a bug capture, freeze the first wrong frame. Save both full projections, the split line, the layer or depth, the final image and the pin's screen position from that same draw. Keep the cue's intended recipients and current viewport owners with it. A crop of the combined picture alone can conceal which camera discarded the mark.

## The center exists but the stripe is gone

![On the same stripe, moving the sample grid half a pixel changes one hit to zero. A wider scan finds 11 more misses for the cubic camera, bringing its total to 192.](phase.svg)

Even with one well-defined center, a thin stripe can fall between two output samples. Over a full crossing, the cut and the wider cubic **each missed 192 of 1,281 positions** on a fixed grid. The cut left 189 stripes with no geometric coverage. The cubic left none. Sampling more densely can only help where some coverage survives. [Why the totals match](sampling.md)

## How the question changed

The [earlier screen](../horizon/matrix.md#what-changes-if-one-stream-disappears) returned three 2026 headings for co-located play. None described this problem. Asking how a game merges two projections led to an [inspectable camera pair](https://github.com/godotengine/godot-demo-projects/blob/master/viewport/dynamic_split_screen/README.md). Four qualifying results across two query languages came from that single project. [The comparison](selection.md) keeps the false leads and shows how the result depends on that project.

## Reproduce

From the repository root, use Python 3.10 or newer. The first command checks the saved search decision, nine measurement tables, three diagrams and independent calculations offline. It writes no files. The next two print the pin errors and the original 4,200 stress cases as TSV.

```sh
python -S studies/shared-view/check.py
python -B -S studies/shared-view/measure.py pins
python -B -S studies/shared-view/measure.py expanded
```

[Search plan](protocol.md) · [18 search slots](screen.tsv) · [Numerical plan](plan.md) · [Pixel follow-up](follow-up.md) · [Width follow-up](edge-plan.md)

[Fixture](fixture.py) · [Projection](join.py) · [Measurements](measure.py) · [Independent checks](oracle.py) · [Verifier](check.py) · [Diagrams](figures.py)

Original experiment, writing, data and diagrams by Realism Lab contributors. [MIT code](../../LICENSE) and [CC BY 4.0 study material](../../ATTRIBUTION.md). Linked sources remain with their authors.
