# The floor looked better. The crate looked worse.

[Compare six views](https://dlcksghl159.github.io/realism-lab/dispatch.html#light) · [Play and press B](https://dlcksghl159.github.io/realism-lab/route/) · [Filter plan](filter-plan.md) · [Data](filter-results.json) · [Raw samples, 48.5 MB](https://github.com/dlcksghl159/realism-lab/releases/download/v0.7.0/depot-samples.zip)

The concrete occupies much of the view. Averaging nearby light samples made it cleaner. The same operation made dark contacts four times less accurate. If you have time for a single check, compare the open floor and the space under a crate separately.

## Two different comparisons

**In the game**, press B to see a change in the whole lighting treatment. [The shader](../../web/route/finish.js) switches between uniform fill and local bounce, occlusion and courier light. The [full renderer](../../web/route/stage.js) also changes floor reflection and atmospheric effects. The paired captures share camera, pose, course, sky direction, direct shadows and material maps. Several things change together. Use those frames to decide where to look.

**In the experiment**, vary only the filter. Score the bake before packing, tone mapping, direct sun, specular reflection, camera effects or UI. A vertex receives a relative RGB value for a white Lambertian surface. All directions use the same geometry, materials, light powers and four iterations of indirect transport. Change the sun direction across three trials. Each trial compares a 128-ray candidate against a separate 512-ray bake with a different sampling phase. The latter still has noise and shares model errors. It gives no ground truth about appearance on screen.

## How much smoothing to keep

On an [earlier mesh](filter-pilot.json) we tried 0, 1, 3, 6 and 12 passes. We then published [the decision rule](filter-plan.md) and [input digests](filter-lock.json) before the three new directions. The filters share triangle edges. Proximity and normal agreement determine the first weights. A gate reduces mixing across a change in visibility or log brightness. The split version keeps that gate fixed for six passes on the concrete and one elsewhere. The [equations and seeds](filter-plan.md#fixed-comparison) are part of the test.

Each value below is mean absolute linear RGB error × 1,000. Lower is closer to the 512-ray estimate. Each of the 397,994 static vertices has equal weight regardless of area or visibility. The 79,168 floor vertices and the contact subset overlap. “Contact” means the reference short-range visibility score was below 0.7. This includes dark recesses away from the floor. It does not identify physical contact. The score averages hit distance in metres multiplied by 1.85 and clamped to 0–1.

| Sun | Filter | All | Floor | Other | Contact | All, p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| High west | Raw | 10.676 | 23.154 | 7.578 | 3.187 | 49.038 |
| | Smooth | 15.512 | 13.899 | 15.913 | 12.989 | 55.586 |
| | Gated | 7.628 | 12.114 | 6.514 | 3.140 | 32.899 |
| | Split | 7.179 | 9.859 | 6.514 | 3.202 | 30.413 |
| East | Raw | 10.585 | 23.278 | 7.433 | 3.128 | 48.965 |
| | Smooth | 15.426 | 13.991 | 15.782 | 12.911 | 55.299 |
| | Gated | 7.547 | 12.180 | 6.396 | 3.082 | 32.710 |
| | Split | 7.079 | 9.826 | 6.396 | 3.138 | 30.126 |
| Raking | Raw | 10.517 | 23.160 | 7.378 | 3.079 | 48.728 |
| | Smooth | 15.125 | 13.845 | 15.443 | 12.466 | 54.134 |
| | Gated | 7.482 | 12.115 | 6.331 | 3.020 | 32.627 |
| | Split | 7.020 | 9.796 | 6.331 | 3.079 | 30.080 |

**Decision.** Split passed the planned minimum 15% overall reduction and maximum 5% contact penalty for all three lights. The overall reductions were 32.75%, 33.13% and 33.25%. The contact changes were +0.45%, +0.30% and −0.009%. Gated also passed. If the view centres on contacts, the single gated pass is worth testing first. [The game export](filter.py) uses split with a fourth, art-directed sun.

**Failure to inspect.** Under the east light, 175,005 of 397,994 vertices got worse with split. The largest regression is vertex 338,891 in the transfer area's print batch at (−2.118, 2.405, −9.727) m. Error rose from 0.02495 to 0.40071. This is a mesh sample. Whether the printed shape covers that point in a particular frame depends on its cutout and the camera. The [table](filter-results.json) keeps group sizes, p95, maximum, counts and positions even when the method passed.

## Where the light comes from

1. [Trace the rigid hall](transit.py) with cosine-weighted hemispheres and a random azimuth per receiver. The model uses per-material average diffuse maps, an approximate metal response and finite shadow rays to the fixture centres. Printed cutouts receive light without blocking their backing panels. At a first hit, trace towards the sun from the actual surface point.
2. Reuse the sparse transport paths during four Jacobi iterations. Interpolate hit energy with two quantised barycentric coordinates. Keep the visible sun separate for the runtime shadow pass. Moving geometry contributes no bounced light to this solution.
3. [Filter connected triangles](polish.py) and [pack the mesh](pack.mjs). The carrier reads six directional values per probe on a 32 × 5 × 68 grid. Check thin walls and closed shutters for leaks. Probe interpolation knows nothing about a change in visibility inside one cell.
4. In [the live renderer](../../web/route/stage.js), mix baked values, an environment, a static sun shadow, a moving shadow and local cues. Full quality adds a planar reflection and an [air pass](../../web/route/air.js) where supported. Light quality retains the local bake. The settings menu and B control different variables.

## Cost on one desktop

[Timing protocol](cost-plan.md) · [5,184 GPU intervals and 54 interface runs](cost.json.gz) · [Recalculate](cost_scores.py)

Chromium 145.0.7632.6, ANGLE D3D11, GeForce RTX 4060, pixel ratio one. Three processes, six poses, four configurations and 24 measured rounds after eight warm-ups. Each cell gives median / nearest-rank p95 GPU milliseconds over 432 draws. Queries wrap scene submission, with the ghost off. CPU submission, display, input, presentation wait, browser layout and paint are separate. The smaller viewport still used the desktop GPU.

| Size | Uniform, Light | Baked, Light | Uniform, Full | Baked, Full | Median paired Full / Light, baked |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1280 × 720 | 1.017 / 1.537 | 1.028 / 1.400 | 1.130 / 1.563 | 1.518 / 2.242 | 1.455 |
| 1920 × 1080 | 1.797 / 2.193 | 1.799 / 2.196 | 2.094 / 2.611 | 2.757 / 3.510 | 1.513 |
| 844 × 390 | 0.610 / 1.446 | 0.637 / 1.447 | 0.662 / 1.442 | 0.927 / 1.978 | 1.440 |

With the bake on, switching to Light cut the median by at least 20% in every session at every size. Pooled p95 fell too. No measured interval exceeded 16.667 ms. At 1080p Full, CPU submission was 0.50 / 0.80 ms. The median Full GPU time by session was 2.748, 2.742 and 2.774 ms. The command below prints all sessions. Directly adding CPU and GPU intervals would double-count overlapping work.

For a separate interface check we timed six whole jump runs per session and size after two warm-ups. The numbers are medians of the 18 per-run means. The panel measurement includes forced layout through the last rectangle read. Camera timing excludes the driver and pose setup. Both exclude scene drawing.

| Size | Camera, ms / frame | Panel, ms / frame |
| --- | ---: | ---: |
| 1280 × 720 | 0.0504 | 0.1408 |
| 1920 × 1080 | 0.0508 | 0.1346 |
| 844 × 390, touch layout | 0.0490 | 0.1221 |

Measure native target hardware after a sustained run before making a frame-rate or battery claim.

## Reproduce the comparison

From the repository root, check the saved decision and timing records with Python 3.10+. Download [depot-samples.zip](https://github.com/dlcksghl159/realism-lab/releases/download/v0.7.0/depot-samples.zip) for the second pair. The archive reader checks the [byte lengths and SHA-256 digests](samples.json) in memory. The independent filter needs NumPy only. Paths below assume the ZIP is in the current directory.

```sh
python -S studies/route/filter_scores.py
python -S studies/route/cost_scores.py --raw
python -S studies/route/archive.py --file depot-samples.zip
python studies/route/scatter.py --file depot-samples.zip
```

To check every recorded source digest, including the versioned npm lock file, run `python -S studies/route/cost_scores.py --sources --raw` in a separate checkout of [v0.7.0](https://github.com/dlcksghl159/realism-lab/tree/v0.7.0). The main branch changes with each release.

[The second implementation](scatter.py) uses double precision and accumulates both ends of each face edge directly. The original uses a single-precision SciPy sparse matrix. Across all methods, directions and groups the largest differences were below 5.2 × 10⁻¹⁰ for means, 3.5 × 10⁻⁸ for p95 and 7.6 × 10⁻⁷ for maxima on this machine. Tiny changes can flip the count of individual regressions. The independent check allows a rounding band of 10⁻⁵ for those comparisons.

The archive contains the mesh and seven unfiltered bakes, including the game sun. In `geometry.bin` each JSON record has `n` little-endian float32 vertices of 14 components each, then `m` triangles of three local uint32 indices each. Each vertex holds position, normal, UV, colour, roughness, metalness and emission scale. The bake buffers hold little-endian float32 RGB and visibility for all vertices in mesh order, including placeholders for moving parts, then six directions for each probe. The seed and direction are in each sidecar. [Asset provenance](../../ATTRIBUTION.md) includes the seven CC0 material sources.

See the [build instructions](README.md) for the ray tracer and live GPU run. [The earlier intake pilot](filter-pilot.json) used a different mesh. The distribution contains its summary only.
