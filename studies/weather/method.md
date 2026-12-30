# Two clocks in the same shot

The game draws falling marks over an exposure and proposes splashes on the deck. One clock spans 1/30 s. The other must reach back over the time a drop takes to fall from the awning, here 0.4 or 0.8 s. The [original plan](plan.md) gives the full poses and sign conventions.

## Predict a streak

Let U be the horizontal drop velocity, w the positive fall speed and C the camera velocity. For exposure duration e, start with a known position at shutter close. Back up by Ue horizontally and rise by we. Project that earlier point from the earlier camera. In 2D, 1 m spans 80 pixels. In 3D the eye looks along +z. Given a point relative to the eye, use

```text
screen x = 480 + 480 x/z
screen y = 270 − 480 y/z
```

For a candidate rule, hold the camera at shutter close and back up using its chosen horizontal vector. Measure the distance between the two predicted opening points in pixels. Average squared distances over all six side strokes or eighteen perspective strokes and take the square root. The closing points match by construction. With uniform translation over the exposure, U − C reproduces both projections.

In Dolly, horizontal x stays constant relative to the eye, while depth decreases. At the right edge of the near row, x = 1.8 m and depth goes from 4.8666… to 4.8 m. The projected point moves right by 180/73 px. At the opposite edge the sign reverses. A side camera discards depth and sees neither movement.

The exposed drops all finish 0.6 m above the awning. This isolates streak geometry from the separate splash calculation. [Garg and Nayar](https://www1.cs.columbia.edu/CAVE/publications/pdfs/Garg_IJCV07.pdf#page=22) also examine photometry and blur. We leave out focus, brightness, drop shape and occlusion during exposure.

## Predict an impact

Let `P(t)` be the horizontal center of the moving platform. A proposed impact at local point p and time t passed roof height H at `t − τ`, with `τ = H/w`. The horizontal offset from the roof center at that earlier instant is

```text
p + P(t) − Uτ − P(t − τ)
```

Test its absolute components against the roof half widths. Contact on the edge intercepts the drop. In 2D test x alone. In 3D require both x and z to be inside. Equivalently the center of the blocked patch on today's deck is

```text
B = Uτ − [P(t) − P(t − τ)]
```

For constant deck velocity D this reduces to `(U − D)τ`. For an accelerating deck the displacement matters. In Brake, `P(t) = −1.5 t²` along x during the last 0.8 s before stopping at zero. At +0.10 s the 3 m/s and 6 m/s drops crossed the 2.4 m roof height at −0.70 and −0.30 s. Their patches are centered at −0.735 and −0.135 m. Only the second spans x = 0.

[The implementation](rain.py) divides the deck at every true and estimated edge. A backward test at one point per cell classifies its entire interior. Cell edges have zero length or area in these totals. To cross-check, we also integrate piecewise linear velocity by trapezoids, translate the roof forward and compute rectangle overlaps directly. Positions, areas and squared errors use rational arithmetic.

## Read the scores

Each candidate is uniform over the deck and equally likely to belong to either speed class. This specifies the proposed hits directly. Equal airborne densities would weight faster drops more heavily at a horizontal surface.

Every blocked patch fits entirely on the deck. Let A be its length or area, S the deck measure and J the overlap of predicted and true patches for one speed. The three fractions in [scores.tsv](scores.tsv) are averaged across speeds and printed as percentages.

| Field | Measure | Question |
| --- | --- | --- |
| `false_on_cover_pct` | (A − J) / A | What share of true cover gets false splashes? |
| `erased_on_open_pct` | (A − J) / (S − A) | What share of true hits is lost? |
| `wrong_pct` | 2(A − J) / S | How many proposed impacts change decision? |
| `net_pct` | 0 here | How much does the total change per candidate? |

In Pier, sharing the velocity relative to the camera puts the slow blocked patch 1.60 m from its true center and the fast one 0.80 m away. Each is 1.20 m wide. The slow patch loses all of its cover. The fast one loses two thirds. With equal weights this gives 5/6. A smaller deck could crop one of the shifted patches and change the total.

## When one texture is enough

Where the slow and fast masks disagree, a single binary decision must be wrong for one of the two classes. Its best possible error fraction across the deck is half the measure of that disagreement divided by S. Choosing either exact mask everywhere attains this bound. In 3D Bend it is 2.608%. Using a common 0.6 s delay yields 2.787%.

For ambient splashes independent of visible drops, average the two *exposure* masks instead. A texel can receive probability 0, ½ or 1. Drawing independent events with that probability recovers the intended local mean in this equal mixture. It loses correspondence between a falling mark and its impact. A wet material with drainage needs its own state too.

## One spot between ticks

The first slow drop intercepted over the center after Brake satisfies `1.5 (t − 0.8)² = 0.6`, giving `t = 0.8 − √0.4` seconds. The fast class already has cover at the stop.

The main trial linearly interpolates deck positions 1/8 s apart, with the newest at the query. For the [follow-up](phase-plan.md), the newest position can be older. [The phase sweep](phase.py) moves the record clock in 0.5 ms increments and solves the crossing on each resulting linear segment. This counts tested placements. It gives no likelihood for an arbitrary device.

| Poses and rate | Center still exposed at 168 ms | Maximum delay across phases | Worst wrong share on Brake, 3D | On Bend, 3D |
| --- | ---: | ---: | ---: | ---: |
| 8 at 8 Hz | 231/250 | 3.096 ms | 0.047% | 0.047% |
| 14 at 16 Hz | 80/125 | 0.773 ms | 0.010% | 0.012% |

The last two columns use the original assessment times. Each recorded path still returns the correct center decisions at 10/60 and 11/60 s after the stop. For bounded coordinate acceleration a and sample interval h, linear interpolation with bracketing poses has position error at most `a h²/8`. This follows by bounding the error between the path and its chord by two parabolas of curvature ±a through the segment endpoints. Even a small error can cross an edge.

## Where to apply the result

- [Cyanilux's implementation](https://www.cyanilux.com/tutorials/rain-effects-breakdown/) suggests world simulation when the emitter follows the camera. [Unity's renderer](https://docs.unity3d.com/6000.0/Documentation/Manual/PartSysRendererModule.html) offers separate camera and velocity stretch controls. Check for camera motion applied twice. If the camera rotates, project the actual endpoints under their respective views. Reset the exposure at a cut.
- [The GDC material on Assassin's Creed IV](https://bartwronski.com/wp-content/uploads/2014/03/ac4_gdc.pdf#page=85) describes rain clusters around the eye, a top-down rain map and screen-depth collisions. [The Remember Me presentation](https://seblagarde.wordpress.com/wp-content/uploads/2013/08/gdce13_lagarde_harduin_light.pdf#page=133) describes a depth map used to place splashes and occlude nearby layers. For an effect using such a map, find out which pose produced it. Our rules isolate choices without simulating either game's renderer.
- A real [Vancouver overhang study](https://spectrum.library.concordia.ca/id/eprint/986029/) measured different protection across a façade and dependence on wind. [Optical drop measurements](https://amt.copernicus.org/articles/11/1377/2018/) report distributions of fall speeds that broadened in turbulent conditions. The ferry's quick stop is a game cue. The test assumes straight drop paths, fixed velocities per class, one thin roof, rigid translation and no airflow changes around it. For a rotating awning, transform the earlier point into the roof's earlier local frame. For a moving or tilting plane with variable height, solve for the crossing first.

[Return to the ferry](README.md)
