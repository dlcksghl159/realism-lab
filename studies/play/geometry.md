# Which triangles matter?

[Open the 3D inspector](https://dlcksghl159.github.io/realism-lab/mesh.html) · [Try the worst test shot](https://dlcksghl159.github.io/realism-lab/mesh.html?pose=breakfast-1&mode=2) · [Use the tools on your own meshes](../../skills/realism-lab/references/geometry.md)

[![The selected wireframe and the shaded game at the same lens position.](../../docs/media/play/triangles.webp)](https://dlcksghl159.github.io/realism-lab/mesh.html)

A player can look straight at the dial or lean over the breakfast plate. Giving every knob more polygons costs detail somewhere else. On this counter we got the best primary-ray match by measuring where simplification changed a view, allocating the budget, then **tracing the assembled mesh again**. A later, more accurate solution to the allocation table made the assembled result slightly worse.

## The unit of comparison

The original counter contains 1,220,217 triangles across 722 object and material groups. We evaluated the Blender objects with the same 30 seated lettering elements, preserved the material splits, and used [meshoptimizer 1.3.0](https://github.com/zeux/meshoptimizer#simplification) with normals, UVs and fold preservation. A candidate can miss its requested fraction. We compare measured counts within 1%. The glass stays in the triangle totals. It is excluded from visibility, leaving 721 groups. Leaf cards count as solid. The jet and steam are absent.

For each fixed camera we shoot through the centers of a 768 × 432 grid. A ray counts once if its nearest object or material changes, its hit becomes a miss or vice versa, or its distance to the same group shifts by **more than 0.5 mm**. We count both sides of a triangle. Record the machine mask and the angle between interpolated normals on matches separately. An invisible split of two identical-looking surfaces can still incur a penalty.

We report the median of paired reductions, `100 × (1 − candidate / baseline)`, with one value per shot. Negative values mean more mismatches. Dividing the medians in the tables below gives a different number. Camera positions share the same room and nearby rays share geometry. The samples do not represent independent users. These scores exclude color, lighting, quantization after export, runtime and human preference.

## Two failed starts

**[First plan](mesh-plan.md) · eight development views.** Allocating 80% to controls, 38% to the rest of the unit, 19% to breakfast and 9% to the room sounds plausible. On the gauge, mismatches fell from 9,452 to 749. On five of eight views they rose. The median was **10.84% worse**, with breakfast 44.78% worse. The machine outline improved, so a check limited to the silhouette would have missed the collateral damage.

**[Second plan](distance-plan.md) · 48 new views.** A common error limit, adjusted by bisection on triangle counts alone, spent 99,093 triangles on two pot inserts. We also tried constraining the controls four times and the machine twice as tightly. This protected some views but missed both the 25% target and the requirement of six improving families.

| Method | Triangles | Wins vs uniform | Median paired reduction | Positive families | Worse mean normal angle |
| --- | ---: | ---: | ---: | ---: | ---: |
| Uniform | 365,264 | — | — | — | — |
| Priority | 365,261 | 24 / 48 | +0.39% | 3 / 8 | 24 |
| Common distance | 365,260 | 14 / 48 | −17.82% | 2 / 8 | 21 |
| Tighter near controls | 365,263 | 30 / 48 | +20.92% | 5 / 8 | 1 |

The common distance regression affected counter, cup, left, gauge, right and warmer. With tighter controls, the negative family medians were breakfast (−4.29%), cup (−39.17%) and warmer (−50.19%). On warmer 3 the tighter policy increased mismatches by 185.51%. These names belong to the 48-view run. The inspector uses a separate, later set of camera positions.

## Place a value on each upgrade

The [third plan](allocation-plan.md) uses the original eight poses for calibration. Create 15 simplification tiers for every group. Generate them simultaneously across the scene. Give a group one unit of loss when a reference ray switches away from it or exceeds the distance tolerance. For a switch also give the incoming group half a unit. No penalty goes to the background. Call this **count**, labeled **Visibility** in the viewer. A second estimate, **mixed**, adds machine mask penalties and continuous distance and normal terms.

For each group discard dominated tiers and take the lower convex envelope. Start with the smallest choice and buy the next available upgrade with the largest loss saved per triangle. Keep the crystal intact. Stop when no next upgrade fits the remaining budget. This is related to [image-driven simplification](https://faculty.cc.gatech.edu/~turk/my_papers/image_simp_tog2000.pdf) and a [multiple-choice knapsack](https://www.mdpi.com/2227-7390/13/7/1097). Our loss measures geometry on a fixed ray grid.

| 64 new views | Triangles | Median wrong | Median mask mismatches | Median of mean normal errors | Reduction vs uniform |
| --- | ---: | ---: | ---: | ---: | ---: |
| Uniform | 365,264 | 10.817% | 242 | 1.111° | — |
| Visibility | 365,257 | 0.243% | 11 | 0.105° | 97.61% |
| Mixed | 365,261 | 0.272% | 7.5 | 0.070° | 97.44% |

Both met the decision rule and beat uniform at all 64 poses. Both reduced mean normal error on every view. Visibility also beat the tighter distance policy by a median of 96.70%. **We used Visibility** for the game because its median mismatch rate was lower. Mixed would deserve another look if silhouettes or normals were the primary target.

| Camera family | Counter | Front | Left | Right | Gauge | Cup | Warmer | Breakfast |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Paired reduction | 95.99% | 98.35% | 98.87% | 95.10% | 97.39% | 98.60% | 93.67% | 97.76% |

On [breakfast 1](https://dlcksghl159.github.io/realism-lab/mesh.html?pose=breakfast-1&mode=2), the weakest result, 57,552 rays became 15,519. The 73.03% reduction still leaves 4.68% of the view wrong. On a separate wide orbit outside the training corridor, the selected allocation beat uniform on all 12 views with a median reduction of 98.00%. All 12 still look at the same machine.

## What the optimizer missed

This is a follow-up after committing to the game mesh. We kept the original selection. The [standalone allocator](../../skills/realism-lab/scripts/allocate.py) repeats the default choice with rational comparisons on the supplied numbers. Its optional `--exact` mode uses a multiple-choice dynamic program. The first skipped hull upgrade gives a shadow price per triangle. Subtract each group's minimum price-adjusted loss. The resulting nonnegative penalties plus the price of unused capacity sum to the gap to the fractional bound. That lets the exact search discard hopeless states while keeping useful tiers above the hull. A work limit fails explicitly.

| Count policy | Triangles | Predicted loss | Reassembled loss on 8 calibration views |
| --- | ---: | ---: | ---: |
| Fractional lower bound | 365,261 | 8,427.68 | No discrete mesh |
| Original hull choice | 365,257 | 8,434.50 | 7,667.50 |
| Exact discrete choice | 365,259 | 8,428.00 | 7,878.50 |

The bound applies only to the independent estimates. Exact selection changed 21 groups. Across 64 new views it reduced mismatches on 10, tied on one and increased them on 53. The median increase was **20 of 331,776 rays**, small but opposite in sign to the estimate. On the 12 wider views it lost 11 times. Running the same check on mixed changed six groups. The 64-view median delta was zero with seven wins and 23 losses. See [integer.py](integer.py) and [the per-shot record](snapshot/integer.json).

We substituted each of the 21 changes **alone**, holding all other geometry at the original selection, and rescored the eight development views. These temporary meshes have different triangle counts. They diagnose the estimate and cannot compete in the budgeted ranking.

| Group | Triangle change | Predicted change in loss | Actual change in total loss |
| --- | ---: | ---: | ---: |
| Folded linen | +3,028 | −299.5 | −164.5 |
| Porcelain band 004 | −576 | +56 | +80 |
| Porcelain band 003 | −116 | +11 | +33 |
| Foil 002 | −242 | +23.5 | +36 |
| All 21 changes | +2 | −6.5 | +211 |

The individual measured deltas sum to **+211**, the same as changing all 21 together. There was no net interaction among these replacements at this precision. Charges on the replaced groups alone summed to +173. The rest accrued to other groups. The synchronized tier sweep had evaluated objects against different neighbors. It overvalued the linen improvement by 135 weighted units. The [individual swaps](snapshot/exchange.json) and [scoring code](exchange.py) keep the two explanations separate.

## Did the objects still touch?

We projected opposing support triangles onto the counter plane. For each overlapping pair, signed vertical distance is affine on the overlap of nonvertical faces. Its minimum can occur at a projected vertex or an edge crossing. We tested both, then cast opposing rays near each reported witness. The checks agreed to within 0.0005 mm. This is a numerical repeatability check. Rigid support does not model pastry deformation or folded fabric.

| Gap in mm | Original | Uniform | Visibility |
| --- | ---: | ---: | ---: |
| Pastry on plate | ≈ 0 | +0.29763 | ≈ 0 |
| Plate on cloth | 0 | −0.00046 | −0.00257 |
| Saucer on counter | 0 | 0 | 0 |
| Latte on saucer | 0 | 0 | 0 |
| Espresso on grate | 0 | +0.13017 | 0 |

The plate sank slightly further into the cloth. Neither geometry cost explicitly favored support. A game with pickup, climbing or sliding needs independent tests of its collision geometry. [Probe implementation](seating.py) · [Witnesses](snapshot/seating.json)

## How close is the browser preview?

A float64 CPU rasterizer independently counted mismatches with a clipped z-buffer on 84 poses and four policies. Across 336 counts, the largest absolute discrepancy versus Embree was ten rays for the tighter distance policy and three for Visibility. It gave 97.6068% paired reduction against uniform on the 64-view set. [Raster code](raster.py) · [All counts](snapshot/z-buffer.json)

The interactive viewer ships the exact float32 positions and triangle order, packed display normals and a 10-bit group ID. It uses a normalized depth buffer. We tried three paths at 768 × 432. Standard projection stores hardware depth. The second path stores `z / (1 + z)` from reciprocal clip W for metric forward distance `z`. The last intersects the pixel-center ray with the triangle plane in the fragment shader before applying the same mapping. Invalid plane depths fall back to the interpolated value. The extra calculation is confined to **Error** mode.

| Backend | Depth path | Median absolute count difference | Peak | Checks over threshold |
| --- | --- | ---: | ---: | ---: |
| RTX 4060 | Native | 9 | 70 | 0 |
| RTX 4060 | Remapped | 4 | 37 | 0 |
| RTX 4060 | Plane | 2 | 13 | 0 |
| SwiftShader | Native | 47 | 1,241 | 5 |
| SwiftShader | Remapped | 46.5 | 1,264 | 4 |
| SwiftShader | Plane | 18.5 | 112 | 0 |

Each row covers 84 views × three candidates. We also compared the source to itself 84 times per row and always got zero. The regression check flags a difference of at least 0.25% of the grid in **any** of three totals, switches, depth-only or combined. That threshold is an engineering guard for this fixture. These are aggregate count differences. Two wrong locations can cancel. Different viewports change both quantization and sampling.

Use [the live checks](../../tests/mesh-depth.mjs) for the current machine and [the recorded readbacks](snapshot/overlay.json.gz) for the table. The controls `--native-depth` and `--adjusted` deliberately retain their failures on the tested software backend. To record, add `--all --record` to each control and the default. Run once with `LAB_GPU=1` and once with `LAB_GPU=0`. `overlay.py --collect` replaces the snapshot from the six local records.

## Rebuild the comparison

Run from the repository root. For a **score replay** use only Python 3.10 or later. The four primary inputs are the [first two runs](snapshot/distance.json.gz), [tier losses](snapshot/options.json.gz), [assembled validation](snapshot/transfer.json.gz) and [independent raster counts](snapshot/z-buffer.json).

```sh
python -S studies/play/ray_scores.py
python -S studies/play/move_scores.py
python -S studies/play/triangles.py
python -S studies/play/integer.py
python -S studies/play/exchange.py
python -S studies/play/overlay.py
python -S studies/play/repeat.py
```

For **new rays on the exact inputs**, start in an empty checkout. Get [bar-geometry.zip](https://github.com/dlcksghl159/realism-lab/releases/download/v0.6.0/bar-geometry.zip) and put it in `dist/`. It holds the evaluated object and material streams, transforms, stamps and milk mask. The extractor checks [all digests](snapshot/source-lock.json) and refuses to replace different inputs. Use Node 22 and a local Python environment with NumPy, Pillow and embreex. The additional support and raster checks use SciPy and Numba. See [the build notes](rebuild.md) for versions.

```sh
npm ci
python -S studies/play/source_cache.py --extract
node studies/play/simplify.mjs
node studies/play/simplify.mjs --tiers
python studies/play/distance.py
python studies/play/sweep.py
python studies/play/tier_fit.py
python studies/play/transfer.py
python studies/play/ray_scores.py --live-cache
python studies/play/move_scores.py --live-cache
```

Optional follow-ups use the same `.local/bar-play` directory. Run them in this order if running all of them.

```sh
python studies/play/integer.py --cast
python studies/play/exchange.py --cast
python studies/play/raster.py
python studies/play/seating.py
python studies/play/visibility_demo.py --full
```

The last step re-exports all matched primary passes and checks the portable scorer against the original calibration table. The small [practice kit](snapshot/visibility-example.zip) uses fewer cameras, tiers and pixels. The WebGL packer `python studies/play/triangles.py --build` regenerates the geometry and saved reference maps. It updates published files. Use it in a disposable copy after confirming that the source, counts and triangle digests match.

### What repeats after rebuilding the source?

We tried a fresh Blender 4.5.11 export in a second checkout with the same twelve verified assets. All 722 groups and lengths agreed. Thirteen groups changed bytes, including index order on cloth, lettering and a spoon. Within each changed group we sorted the three vertices of each triangle on a 1 µm grid, then sorted all triangles, retaining duplicates. The resulting triangle multisets matched. The largest symmetric nearest-vertex distance was 0.0000334 mm or less. This check ignores winding and shading attributes.

Rebuilding every tier from that fresh export changed the assigned counts of 13 groups. The selected mesh spent 365,259 triangles. Visibility still won with 97.55% paired reduction. The difference is evidence from one rebuild only. To compare a future build, use `python studies/play/repeat.py --inspect path/to/other/.local/bar-play` from the checkout containing the exact inputs. [Observed input differences](snapshot/rebuild.json) · [Alternate tier losses](snapshot/rebuilt-options.json.gz) · [Alternate assembled counts](snapshot/rebuilt-transfer.json.gz)

The exact archive replay kept the earlier mesh digests, all camera rows, assembled losses and counts. The packaged allocator adds two labels and compares marginal values as rational numbers. The largest change to a printed bound or gap was below 0.00000000001. We retained [the old and new metadata values](snapshot/arithmetic.json) and used the repeat export for the public transfer table.

### Further reading

- [Garland and Heckbert on quadric error metrics](https://www.cs.cmu.edu/~garland/quadrics/quadrics.html) covers geometric collapse costs.
- [Lindstrom and Turk](https://faculty.cc.gatech.edu/~turk/my_papers/image_simp_tog2000.pdf) describe choosing simplifications using rendered views. Camera coverage limits what the measurement sees.
- [Nathan Reed on depth precision](https://www.reedbeta.com/blog/depth-precision-visualized/) explains the spacing of depth samples under perspective. The plane calculation here is specific to the comparison viewer.
- [Luebke and Hallen](https://luebke.us/publications/pdf/perceptual.ir.pdf) discuss contrast and spatial frequency. We did not apply a perceptual visibility model.
