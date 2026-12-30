# Which answer survives a different reference?

[Back to the pennant](README.md) · [Score calculation](score.mjs) · [Panel results](scores.tsv)

Treat one run as one vector. At 60 Hz a trace contains 480 successive 3D tip positions, with the last repeated endpoint omitted. Use millimetres. For two traces X and Y define the dot product as the **mean** of the dot products at matching ticks. Then the norm of X − Y is exactly their RMS distance. Keep time alignment fixed.

Across all 50 settings and all three targets, 6 × 1 (B) had the smallest RMS tip distance. Next came 3 × 2, then 2 × 3, then 1 × 6 (A). B also beat A on the largest sampled tip distance, XY-only RMS and RMS after linearly interpolating both traces between ticks. In every setting B’s largest sampled absolute length change relative to rest was smaller than A’s. Compliant links can stretch under load, so that last measure alone cannot establish accuracy.

## A distance to a tie

Let the distance between A and B be D. If D is zero they tie for every target. Otherwise set u = (A − B)/D and M = (A + B)/2. Subtracting squared distances cancels the term in the target alone.

```text
eA = ‖A − R‖                    eB = ‖B − R‖
m(R) = (eA² − eB²) / (2D) = ⟨M − R, u⟩
m(T) = m(R) − ⟨T − R, u⟩
```

Positive m means B is closer. Zero gives the plane through M perpendicular to u. Moving R by m(R) times u reaches that plane. No shorter displacement can tie because the absolute projection on a unit direction never exceeds the length of the displacement.

![In the plane of the three traces A, B and R, the 16.02 mm circle about R falls 9.93 mm short of the perpendicular bisector of A and B.](margin.svg)

For the pilot, D is 34.56 mm. The shortest route from R to a tie is **25.94 mm**. The [measured changes](panel.tsv) split into a signed component along u and a perpendicular length. The latter is the square root of total shift squared minus component squared.

| New target | Shift from R | Toward A | Perpendicular | New margin |
| --- | ---: | ---: | ---: | ---: |
| F, 144 × 4 | 16.05 mm | −7.54 mm | 14.17 mm | 33.48 mm |
| T, forces | 16.02 mm | −9.09 mm | 13.18 mm | 35.04 mm |

Even the largest shift-to-margin ratio in the 50 settings was below 0.656. No measured shift could reverse the **whole-loop** choice, even if pointed in the worst direction. These radii only describe the changes tested. They place no upper bound on the distance to an unknown trajectory.

## An allowance has a different boundary

For a limit L, compare the shift to |eB − L|. Below that distance the pass or fail cannot change, by the triangle inequality. Above it, measure the new score. Here R leaves only 1.85 mm of room for B at L = 14.4 mm. All four changes of verdict are in crossing seas.

| Steepness | Hz | B to R | B to F | B to T |
| ---: | ---: | ---: | ---: | ---: |
| 89% | 60 | 10.81 | 17.77 | 18.81 |
| 89% | 90 | 9.77 | 15.13 | 15.28 |
| 90% | 60 | 12.55 | 23.77 | 25.12 |
| 90% | 90 | 10.79 | 18.07 | 20.41 |

Values are in mm RMS. Switching from R to F changed B’s score by at least 1 mm in 17 cases and A’s in 25. Switching to T did so in 32 and 33 respectively. The [plan](plan.md) samples stress cases deliberately. These fractions only describe that panel.

## A single pose can reverse the result

Out of 17,520 ticks per target, A was closer at one tick against R, four against F and two against T. Switching R to F changed the choice five times. Switching R to T changed it three times. All [six distinct ticks](turns.tsv) kept their T ordering with the [two denser force checks](recheck.tsv). Here are three of them. The links pause near each tick, rounded to a microsecond. Cells show A then B in mm at the exact tick.

| Steepness, crossing, Hz, tick | R | F | T |
| --- | ---: | ---: | ---: |
| [89%, 60°, 90, 290](https://dlcksghl159.github.io/realism-lab/wake/#en&test=cloth&view=2d&ink=1&s=89&cross=60&hz=90&t=3.222222) | **11.13** / 11.58 | 11.77 / **11.58** | 13.67 / **8.61** |
| [90%, off, 90, 6](https://dlcksghl159.github.io/realism-lab/wake/#en&test=cloth&view=2d&ink=1&s=90&hz=90&t=0.066667) | 8.23 / **6.67** | **9.31** / 9.48 | **9.73** / 10.46 |
| [89%, off, 60, 13](https://dlcksghl159.github.io/realism-lab/wake/#en&test=cloth&view=2d&ink=1&s=89&hz=60&t=0.216667) | 13.44 / **9.51** | **9.69** / 11.35 | 20.62 / **0.93** |

The last row is a warning against using one refinement as the final answer. Both the initial comparison and the force calculation favor B there.

## Search the gaps between ticks

The [full search](grid.mjs) used R alone over 91 integer steepnesses, two crossing settings and five tick rates. Each [displayed](display.md) tip offset from R is linear between tick offsets d₀ and d₁. Its mean squared length over that interval is

```text
(‖d₀‖² + d₀ · d₁ + ‖d₁‖²) / 3
```

The maximum lies at an endpoint. The **difference** of two squared lengths is a quadratic. It can cross zero twice. Try a one-dimensional A moving from −2 to 2 against a constant B at 1 and a reference at 0. B wins both ticks. A wins the middle half.

We solved each quadratic, including the final wrap. The [smallest A minus B RMS gap](grid.tsv) over the 910 loops was 12.96 mm at ticks, 13.02 mm integrating the displayed segments. A won 24 of 318,864 ticks across 18 settings. All had crossing waves and 60 or 90 Hz. No tick tied within 0.00001 mm.

Splitting at every tick and root gave [44 portions where A won](windows.tsv), totaling 145.66 ms across one traversal of every loop. None lay between two B wins. We checked each root, interval midpoint and winning portion midpoint against the deck. The smallest gap at a winning midpoint exceeded 0.021 mm. Durations describe the mathematical display path. A particular screen may never present those samples.
