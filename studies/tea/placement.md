# A garnish that sits on the dish

Lower one rigid prop at a time. Keep its orientation and lateral position fixed. Stop at the first pair of triangles that would touch and leave a 0.019 mm allowance along world Z. Include each placed triangle in the support for the next piece. We used this rule for four slices of yuja, three chrysanthemums and a sprig of mint, then for 93 small pieces of rolled tea in a spoon.

[Portable tool and usage](../../skills/realism-lab/references/clearance.md#stack-props-on-a-curved-surface) · [NumPy solver](../../skills/realism-lab/scripts/seat.py) · [Blender adapter and separate intersection test](fit.py)

## What changes in this scene

The starting point is the authored **layout**, including hand-adjusted angles, offsets and heights. The spoon starts with randomly scattered pieces. We kept the same random sequence across both mesh budgets by sampling thicknesses before reducing the number of curve sections. Only the vertical offsets change during placement. These are diagnostic results from the scene used during development.

| Blender surface pairs | Pairs examined | Before placement | After placement |
| --- | ---: | ---: | ---: |
| Dish and garnishes, detailed | 36 | 1 | 0 |
| Dish and garnishes, reduced | 36 | 1 | 0 |
| Spoon and leaves, detailed | 4,371 | 115 | 0 |
| Spoon and leaves, reduced | 4,371 | 93 | 0 |

A pair counts once when Blender's BVH reports any surface crossing between two groups. For the initial spoon check the receiving surface is the spoon bowl. The final check also includes the handle and trim. Each flower counts as one group. Petals meeting **within** a flower are outside this test. Table contacts and the cloth under the stand appear in a separate printout. Coincident surfaces can be reported there too. This test does not rule out full containment, floating, tipping, or changes in a subsequently compressed asset.

Use the [scene setup](optics.md) and run `python studies/tea/mint.py` with the same art dependencies. Then run the two budgets.

```sh
blender -b --factory-startup --python-exit-code 1 --python studies/tea/atelier.py -- --set --fit --skip --device CPU
blender -b --factory-startup --python-exit-code 1 --python studies/tea/atelier.py -- --set --fit --skip --device CPU --live
```

## Check the mathematics independently

For a pair of triangles project both onto the plane perpendicular to the chosen up axis. Where both have height, the difference is affine. Its maximum occurs at a vertex of the overlap polygon. Projected edge crossings matter even when no corner of either triangle lies inside the other. The solver also tests collapsed projections. It prunes by projected bounds and the best signed height difference already found.

A separate check optimizes six barycentric weights with SciPy's HiGHS solver. Each triplet is nonnegative and sums to one. Require the two horizontal coordinates to match and maximize the difference in heights. This route has no edge enumeration or tree pruning.

```sh
python studies/tea/seat_check.py
python tests/test_seat.py
```

| Fixture | Scenes | Projected contacts |
| --- | ---: | ---: |
| Scattered | 256 | 105 |
| One short projected edge | 256 | 118 |
| One vertical triangle | 256 | 138 |
| Small footprint near the centroid | 256 | 256 |
| Two triangles against three | 256 | 254 |

All 1,280 classifications agreed in this run. Among the 871 contacts the largest absolute difference was below 1.1 × 10⁻¹⁴ in these synthetic units. The repeat check allows 10⁻⁷. This sample gives no universal tolerance. Keep local coordinates near the origin, test the baked triangulation, and budget for runtime rounding.

For a game with loose objects, a rigid-body settle or a constraint on the center of mass may be a better final step. For art-directed still life, inspect a low, backlit view. Edge highlights can reveal a gap that is invisible to the normal play camera.
