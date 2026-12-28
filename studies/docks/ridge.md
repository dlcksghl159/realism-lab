# Spend triangles on the horizon

**Use the crest mesh for the distant basin. Keep playable ground separate.** In six off-centre views, the p95 skyline error fell from 10.76 angular pixels to 1.61 at the same triangle count. The p95 surface error increased from 9.99 m to 14.05 m. A character on that slope could be on the wrong side of a hill.

![The largest gain and loss come from the same viewpoint. At 183.11 degrees Log misses the high ridge by 35.15 angular pixels, Crest by 0.19. At 34.66 degrees Log is better.](ridge.svg)

Both examples are selected extremes, with the same scale. [Generate the plot from all six test cameras](ridge_figure.py).

## A trade for fixed play areas

If most views are from a courtyard, harbour or race circuit, start with the places the camera can reach. Hold some back. Identify distant surfaces that end against the sky. Keep a dense reference, a regular approximation and a version that favours the silhouette. Test the height of slopes between samples separately. A better view of a tower from the start may come at the expense of a side street or window.

In this experiment the camera stays inside a 100.8 m central opening. We use 512 directions and 65 rings, giving **65,536 triangles**. Only the positions change.

- **Uniform** spaces rings equally between 100.8 and 2,700 game metres.
- **Log** spaces them equally in log radius. More of the detail is near the camera.
- **Crest** starts with Log and tests nine radii at each interior vertex. Select the highest angle from (0, 3, 0). The search extends 45% of one log step in each direction. Adjacent rings remain ordered. End rings stay fixed.

The [published plan](https://github.com/dlcksghl159/realism-lab/blob/ee6f705/studies/docks/ridge-plan.md) fixes the alternatives, split, reference, thresholds and metric. The mesh is a stylized adaptation of [USGS n49w122, 2025-08-13](https://www.sciencebase.gov/catalog/item/689d4590d4be027ac1589938), courtesy of the U.S. Geological Survey, National Map, 3D Elevation Program. We sample a 3,072 × 3,072 window, use approximate sample spacings, multiply horizontal distance by 0.36 and elevation differences by 0.45 and set a fictional lake level. Use the [original data](https://www.usgs.gov/3d-elevation-program/about-3dep-products-services) for geographic work. No USGS endorsement is implied.

## Read the silhouette

At each eye we intersect triangle edges with 4,096 vertical radial half-planes. Keep the highest angle in each direction. One angular pixel is 60° / 1,080. These are units on a cylindrical angle plot. The pixel displacement in a perspective image depends on lens and framing. Positive error means a skyline too high.

The dense reference shares the source and uses 4,096 × 512 cells, or 4,194,304 triangles. The 24,576 held-out directions are samples of six related views of one basin. Median, nearest-rank p95 and maximum are absolute. The mean retains the sign.

| Layout | Centre median | p95 | Max | Mean | Off-centre median | p95 | Max | Mean |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Uniform | 1.70 | 12.09 | 21.59 | −3.08 | 1.68 | 11.77 | 24.48 | −3.02 |
| Log | 2.11 | 10.42 | 39.07 | −3.35 | 2.14 | 10.76 | 39.55 | −3.44 |
| Crest | 0.29 | 1.55 | 6.04 | −0.04 | 0.31 | 1.61 | 6.31 | −0.06 |

| Eye in metres | Uniform p95 | Log p95 | Crest p95 | Crest worse than Log | Worse by over 1 px |
| --- | ---: | ---: | ---: | ---: | ---: |
| −12, 5, −24 | 11.43 | 11.15 | 1.67 | 358 | 50 |
| −12, 5, 24 | 12.60 | 10.40 | 1.56 | 437 | 44 |
| 12, 5, −24 | 11.03 | 10.92 | 1.67 | 389 | 50 |
| 12, 5, 24 | 12.72 | 10.51 | 1.57 | 452 | 54 |
| 14, 13, −18 | 10.43 | 10.93 | 1.72 | 400 | 49 |
| −16, 2, 9 | 12.25 | 10.27 | 1.53 | 411 | 47 |

Against Log, Crest won 21,340 directions, tied 789 and lost 2,447. There were 294 losses over one pixel and 34 over two. The largest regression was 3.28 pixels. Uniform won 13,846 directions, tied 55 and lost 10,675 against Log. Uniform is competitive at the median even though its p95 is worse.

**Reference sensitivity.** Doubling the reference in each direction to 16,777,216 triangles at the central eye changed the reference itself by 0.05 pixels at the median, 0.65 at p95 and 5.12 at worst. Against that finer profile Log scores 10.73 and Crest 1.58 at p95. The central choice survives, but several individual rays depend on reference density.

## The price on the slope

Compare 192 offset log radii at 1,024 offset azimuths to the bilinearly sampled source. Each proxy height comes from one of the two actual triangles in its cell. Units are **game metres**.

| Layout | Median | p95 | Max | Signed mean |
| --- | ---: | ---: | ---: | ---: |
| Uniform | 0.83 | 6.09 | 51.16 | +0.08 |
| Log | 0.55 | 9.99 | 88.11 | +0.01 |
| Crest | 0.52 | 14.05 | 106.28 | +1.90 |

Crest meets the planned p95 reduction (85% against a 20% requirement), worst-view rule and 1.5× surface limit (1.407×). It raises slopes overall. **Uniform** has the lowest p95 surface error. For collision, paths, roads or waterline contact, evaluate the local surface against those tolerances instead of using this choice.

## Verify the geometry

The [exported glTF](../../examples/harbor/art/Basin.glb) uses 33,345 vertices including a duplicated UV seam. An [independent reader](horizon.py) fits the plane through each edge and the eye. It reproduces all 28,672 directions within 0.00006 angular pixels. [Godot reimport](readback.py) with the shipped settings returned the same 65,536 triangles by vertex position. A separate [barycentric check](groundcheck.py) on all 196,608 probes reproduces the signed surface errors within 0.0003 m. These checks cover float precision, triangulation and the import. They leave the effect of shading, camera shake, culling and draw cost open.

Recompute scores from [raw arrays](ridge.npz) and compare to [the summary](ridge.json) with Python 3.10+ and its standard library. The third command also needs Godot 4.8.

```sh
python -S studies/docks/horizon.py
python -S studies/docks/ridge_figure.py
python -S studies/docks/readback.py --godot godot
```

To rebuild the profiles from the [seven input ranges](ranges.json), use NumPy, SciPy, Numba, tifffile and imagecodecs. The download is explicit and verifies approximately 28 MB. Work files stay under `.local/docks/`. The finer reference needs several GB of free RAM.

```sh
python studies/docks/survey.py --download
python studies/docks/ridge.py
python -S studies/docks/groundcheck.py
```

To regenerate just the mesh with the stage tools (also needs OpenCV and FFmpeg for the complete stage), run `python studies/docks/basin.py --only hills` in a working copy. This overwrites `examples/harbor/art/Basin.glb`. Keep local edits elsewhere.
