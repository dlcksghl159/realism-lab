# First contact

[Scrub both shots](https://dlcksghl159.github.io/realism-lab/ground.html) · [English film](https://dlcksghl159.github.io/realism-lab/media/ground/first-contact.mp4) · [Inspect a bucket at 15°](https://dlcksghl159.github.io/realism-lab/ground.html?asset=wooden_bucket_02&pose=14#explore)

[![A rolling wheel lifts off a workshop floor when an empty corner of its box hits first.](../../docs/media/ground/turn.webp)](https://dlcksghl159.github.io/realism-lab/ground.html)

**Start with the support.** Turn a prop through a pose where the corners of its bounding box are empty. If a caster still looks detached after placing the geometry, freeze the pose and change only shadow visibility. Never use a dark contact halo as the sole evidence that a foot is planted.

This study has three separately specified tests and a visual example. The first two candidates missed their thresholds. The motion and shadow clips illustrate a possible mechanism. None of the counts below is a viewer rating.

## A. A box that works upright can fail on a slope

[Original plan](design.md) · [Plan commit](https://github.com/dlcksghl159/realism-lab/commit/9784c61) · [Input lock](sources.json) · [Model counts](snapshot/run/models.csv) · [Direction ledger](snapshot/run/queries.csv) · [Results](snapshot/run/summary.json)

In glTF scene coordinates take a plane with unit normal **n** and signed height **d**. The signed gap of the chosen support is the minimum of **n**·**p** − **d**. A positive value leaves air and a negative value pushes a point below the floor. Move the entire object by −gap × **n**. A linear projection is affine across each triangle, so checking its referenced vertices is sufficient. A convex hull of those vertices retains the same minimum. A box adds corners that may have no geometry.

All 167 specified descriptors and their geometry buffers were available. We excluded `compost_bags` and `modern_wooden_cabinet` for animation, leaving 165 rigid models. We queried each at its native orientation and at 12 azimuths for each of three tilts. The original box is fitted tightly to the **referenced positions** in the initial scene and reused. Its corners turn relative to the support normal. A tight world-axis box rebuilt from every posed vertex before a query against a horizontal plane is exact along world up. That rebuild has a different cost.

The follow-up used all 215 specified model descriptors from eight other categories. `bench_vice_01` has a skin and `horse_statue_01` has morph data. The 213 eligible models use the same angles plus 24 previously unscored directions. These are deliberate category samples of static meshes. Axes, scale and intended use come from the source files. A wall light need never sit on a floor.

| Tilt | First 165 median / p95 gap | Over D/512 | Next 213 median / p95 gap | Over D/512 |
| --- | ---: | ---: | ---: | ---: |
| 0° | 0 / 0 mm | 0 / 165 | 0 / 0 mm | 0 / 213 |
| 5° | 4.55 / 29.60 mm | 1,498 / 1,980 | 4.62 / 33.61 mm | 2,245 / 2,556 |
| 15° | 11.79 / 86.24 mm | 1,762 / 1,980 | 12.31 / 91.61 mm | 2,404 / 2,556 |
| 35° | 23.86 / 173.35 mm | 1,863 / 1,980 | 24.13 / 167.48 mm | 2,448 / 2,556 |

D is the diagonal of the native tight box. D/512 is our engineering tolerance. The projected error depends on position, field of view, direction and display. The per-tilt quantiles pool equally many directions per model. A large prop can dominate a distance in millimetres. Both summaries also report fractions of D scaled by 512 and the residuals of leaving the original pivot alone. Repeated angles for one model are correlated.

[Try the same orientation](https://dlcksghl159.github.io/realism-lab/ground.html?asset=metal_stool_03&pose=14#explore) on a metal stool, a wooden bucket and a fire extinguisher. At 15° and azimuth 37° the box left **7.49**, **49.56** and **0.10 mm** respectively. The diagram projects a convex hull, filling recesses. Display points use three signed 16-bit values with the model's three extents. If each component is rounded to the nearest sample its error is at most its extent divided by 131,068. Hence the worst directional error is at most D/131,068 before readout rounding. The [web packer](../../web/ground_data.py) and [JavaScript check](../../tests/profile.mjs) verify every projection against the original table. The values beside the drawing come from that table.

## B. Can we stop after four points?

[Follow-up plan](transfer.md) · [Plan commit](https://github.com/dlcksghl159/realism-lab/commit/3fd2fc4) · [New inputs](transfer.json) · [Model counts](snapshot/transfer/models.csv) · [Direction ledger](snapshot/transfer/queries.csv) · [Results](snapshot/transfer/summary.json)

Store one minimizing point for each sampled direction on a slope grid. At query time, interpolate the four corner minima and project the four stored points. By the [direction bound](design.md#methods), the true minimum lies between these results in real arithmetic. Use the lower result only if the interval is no wider than D/512. Scan exactly otherwise, including outside the grid. This controls geometry error. It makes no promise about computation time. The CSVs contain the exact answer and both interval ends in metres. Empty bounds mean out of domain. `gap_if_lower_only` and `depth_if_upper_only` in the summaries report what blindly using either endpoint would cost in units of D/512.

We required at least **22 of 24** successful shallow queries on **75% of the models**. For the second study both direction sets had to pass. We checked all bounds and accepted errors within the declared numerical allowance. No accepted result exceeded the tolerance plus that allowance. Even a large fraction of successful queries can conceal many models that need frequent rescans.

| Models and directions | Grid | Queries accepted | Models with ≥22 | Decision |
| --- | --- | ---: | ---: | --- |
| 165 fixed | **5 × 5** | 3,217 / 3,960 | 87 / 165 (52.73%) | Miss |
| 213 fixed | 5 × 5 | 4,005 / 5,112 | 94 / 213 | Sensitivity |
| 213 fixed | **9 × 9** | 4,894 / 5,112 | 175 / 213 (82.16%) | Pass this set |
| 213 fresh | 5 × 5 | 4,066 / 5,112 | 102 / 213 | Sensitivity |
| 213 fresh | **9 × 9** | 4,789 / 5,112 | 158 / 213 (74.18%) | Miss by two models |
| 213 fixed / fresh | 17 × 17 | 5,087 / 5,067 of 5,112 each | 213 / 210 of 213 each | Sensitivity only |

The native control and the 35° stress cases are outside the decision. All **1,980 + 2,556** queries at 35° fall back for the narrow grids. On the first cohort, the wider 3 × 3, 5 × 5 and 9 × 9 alternatives covered only 38, 52 and 69 models on the shallow test. A wider domain at fixed count sacrifices resolution near vertical.

At 25 directions `wooden_bucket_02` passed just **7/24** shallow queries. The denser follow-up added no accepted query for **82** models on the fixed set and **85** on the fresh set. Of these, 81 and 83 already passed every direction with the small cache. `ladder_sectioned_01` still needed exact scans on the fixed set. `garden_hose_wall_mounted_01` and `vintage_flashlight` still needed them on the new set. See `versus_25` in the second summary.

| Category | Fixed | Fresh |
| --- | ---: | ---: |
| Furniture · first grid | 60/82 | — |
| Containers & Storage · first grid | 16/48 | — |
| Electronics & Appliances · first grid | 11/35 | — |
| Apparel & Personal Items · denser grid | 11/18 | 10/18 |
| Decor & Art | 31/35 | 27/35 |
| Food & Kitchen | 28/35 | 21/35 |
| Industrial & Infrastructure | 18/23 | 16/23 |
| Leisure | 10/11 | 10/11 |
| Lighting | 26/32 | 22/32 |
| Office & Stationery | 8/8 | 7/8 |
| Tools & Equipment | 43/51 | 45/51 |

We made 6,105 + 12,993 = **19,098 queries**. All 378 hulls were available. The largest full-scan versus hull difference was 3.31 × 10⁻¹⁶ D or less. A second implementation reloaded the same geometry through Three.js, removed material and image dependencies and checked each projection. Its largest discrepancy was 7.32 × 10⁻⁸ D or less. See the [first](snapshot/run/cross.csv) and [second](snapshot/transfer/cross.csv) maxima per model. A finite test can miss near-degenerate cases. Runtime arithmetic, pose changes and import conversions deserve separate checks.

## C. How much work remains with a full hull?

[Timing plan](timing.md) · [Plan commit](https://github.com/dlcksghl159/realism-lab/commit/7447c74)

The 378 models had **4,169,061** referenced positions, **2,811,233** distinct positions within models and **143,170** convex hull vertices. Count each referenced index once per primitive instance. Keep the original coordinates as Float64 values in each case. The measured function is the [portable JavaScript support query](../../skills/realism-lab/scripts/support.mjs) with one normal across the whole batch. Each tested method uses the same loop.

**The hull passed our timing criterion.** On one Ryzen 5 7500F in Node.js 22.17.0 we ran 24 directions × 6 method orders × 3 processes × 3 methods. Each of the 1,296 timed calls performed 378 projections on one thread. Every session checked all heights against the ledger before timing. The median paired hull/unique ratio stayed below one in every process (0.0939, 0.0935, 0.0945). The overall paired median was 0.09394. Ratios pair two calls inside an order block. They can differ from ratios of marginal medians.

| Prepared positions | Array payload | Session medians in ms | Combined median | Combined p95 |
| --- | ---: | --- | ---: | ---: |
| All referenced | 95.42 MiB | 5.015 / 5.014 / 4.996 | 5.004 ms | 6.023 ms |
| Unique per model | 64.34 MiB | 3.493 / 3.472 / 3.473 | 3.474 ms | 3.918 ms |
| Convex hull | 3.28 MiB | 0.330 / 0.328 / 0.330 | 0.330 ms | 0.423 ms |

[Session 1](snapshot/cpu/session0.csv) · [Session 2](snapshot/cpu/session1.csv) · [Session 3](snapshot/cpu/session2.csv) · [Summary](snapshot/cpu/summary.json) · [Timer](bench.mjs)

This comparison is for warm, prepared arrays. The array payload excludes the runtime, object headers and temporary construction memory. We excluded loading, deduplication, building a hull, animation and rendering. We did not time a grid lookup or estimate how many reuses repay hull construction. For a static object placed once, start with a direct query. For moving rigid props whose shape stays fixed, profile the reduced set in the actual engine. The first full-scan session had a p95 of 8.80 ms. We kept the slow calls.

## A separate example with a wheel

[Motion calculation](roll.py) · [Profile and poses](snapshot/wheel.json) · [Wheel construction](rim.py) · [Workshop](garage.py) · [Shadow control](shadow.py)

The [CC0 Old Tyre by MP](https://polyhaven.com/a/old_tyre) is from a different category. We built the steel rim, fasteners, valve, lighting, workshop and shot around it. The floor has texture relief and no geometric displacement. The path assumes a rigid tire, a horizontal plane and a fixed axle direction. There is no rubber deformation, slip simulation, suspension, load transfer or prescribed contact patch. The rim stays inside the tire. This visual example is separate from the two selection tests.

Project its vertices into the wheel plane. For axle rotation θ and profile point (x,y), support height is the maximum of x sin θ − y cos θ. Only 66 boundary vertices are needed. Integrate this height with respect to angle to move the center along the ground. Between changes of the supporting point, the exact integral is twice the height at the midpoint times the sine of half the angle interval. Both variants use this same horizontal path, running **0.9421 m** over a half turn. The box variant changes only the axle height. At a change of support vertex an edge can have several valid witnesses.

At 91 poses from −90° to +90° in 2° steps, the original rotating box left a **mean 81.15 mm** gap and a **maximum 124.25 mm** gap. The fixed maximum radial distance from the axle gave **0.119 mm** mean and **0.346 mm** maximum. The latter is a numerical diagnostic. The movie shows the box and the actual tire surface. We rendered two views per pair at 1600 × 900, Cycles, 48 samples and a common fixed seed. Motion blur was off. Both panels in each web comparison come from the same decoded frame. The 18-second films use 90 frames per sequence, and a still comparison for the shadow section. The indexed player includes both endpoints.

In frame 22 we also disabled shadow-ray visibility on the wheel and rim while retaining camera, light, pose and environment. Compare [four combinations](https://dlcksghl159.github.io/realism-lab/ground.html#shadow) of height and caster visibility. The treatment can change self-shadow and indirect paths. It is deliberately diagnostic. [Kersten and colleagues' cast-shadow demonstrations](https://kerstenlab.psych.umn.edu/demos/shadows/) and [Adams and colleagues' study of contact in XR](https://arxiv.org/abs/2201.01889) motivate checking the cue under the actual display and viewing conditions. We did not test what fraction of players noticed a given gap.

## Reproduce

The [skill's placement recipe](../../skills/realism-lab/references/evidence.md#rigid-support) runs on one local glTF. The studies are optional. Run commands from the repository root. Python 3.10+ alone can check ledgers, direction choices, counts, stored timing observations, the reference profile and the packed web diagrams.

```sh
python studies/ground/replay.py
python studies/ground/timings.py
python studies/ground/wheel_data.py
python studies/ground/verify_media.py
python web/ground_data.py
```

For a full geometry rerun, we used Python 3.10.10 with NumPy 1.26.4, SciPy 1.15.3, Node.js 22.17.0 and Three.js r180. Install the pinned JavaScript dependencies with `npm ci`. The two [Poly Haven](https://polyhaven.com/license) cohorts use approximately 65.3 and 98.1 MiB of source data. Download only if needed. Image payloads are omitted.

```sh
python studies/ground/collect.py --download
python studies/ground/collect.py --download --transfer
python studies/ground/measure.py
python studies/ground/measure.py --transfer
node studies/ground/cross.mjs
node studies/ground/cross.mjs --transfer
python studies/ground/replay.py --live-cache
python web/ground_data.py --extract
npm run test:geometry
```

Fresh geometry ledgers are written under `.local/ground/{run,transfer}`. The web extractor uses the pinned models and published ledger, and rewrites the two derived display files. For a new timing run use a quiet machine, save earlier local session files separately, and run three fresh processes. The benchmark refuses to overwrite observations.

```sh
python studies/ground/prepare.py
node studies/ground/bench.mjs 0
node studies/ground/bench.mjs 1
node studies/ground/bench.mjs 2
python studies/ground/timings.py --live-cache
```

The wheel can be reproduced separately with Blender 4.5 LTS, Python with NumPy, Pillow and fontTools with Brotli, and FFmpeg with ffprobe. Fetch the garage group (90.8 MiB). The original device was OptiX on an RTX 4060. Replace CPU with OPTIX or CUDA for an available backend. Renderings may vary by backend and denoiser. The control script checks the metadata of the original paired track before it publishes the disabled-caster record.

```sh
python studies/fetch.py garage --download
python studies/ground/wheel_data.py --extract
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/ground/wheel.py -- --device CPU --shot track --resume
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/ground/wheel.py -- --device CPU --shot contact --resume
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/ground/shadow.py -- --device CPU
python studies/ground/wheel_data.py --renders .local/ground/wheel
python studies/ground/media.py
python studies/ground/cut.py
python studies/ground/verify_media.py --sources --master .local/ground/first-contact.mp4
```

The editor saves the 1600 × 900 cut under `.local/ground/`. It leaves the [published 720p copy](../web-film/) in place. The final check decodes the full-size cut, the published film and both player clips. Each half of the two player clips is compared with its intended source and immediate temporal neighbors at reduced resolution. Checksums identify the exact published binaries. To record your own [media inventory](snapshot/media.json) after rendering on another setup, use `--record` in a separate checkout.

Keep scene material, layout and render changes separate from the signed distance measurement. For a moving character use [planted markers relative to the support](../../skills/realism-lab/references/contact.md). For an animated or deforming prop, re-evaluate the relevant geometry each time its internal pose changes.
