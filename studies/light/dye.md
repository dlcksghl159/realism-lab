# The center of the cup got worse

[Run the field test](https://dlcksghl159.github.io/realism-lab/flow.html#transport) · [Inspect the cup](https://dlcksghl159.github.io/realism-lab/flow.html#cup) · [All experiments](README.md)

We wanted to preserve tendrils as coffee hit the surface. A three-pass method won every case in a fresh synthetic set. In the cup, it improved the average while damaging the region the viewer watches. The important choice turned out to be **where to sample on the way back**.

The field in the film is an art-directed scalar moving in prescribed swirls. Its wake, source and grain are designed. The numerical question is how well a sampled texture follows that design. None of the comparisons measures real milk, the Navier–Stokes equations, or volume conservation.

## First make sure the texture changes

Send A, B, then A again through the same open scene. Here A is the transported pattern at dye frame 240 and B is an obvious banded pattern. Keep seed, exposure, materials and camera fixed. We rendered four triplets at 768 × 432 with 24 samples in Blender 4.5.11 Cycles. Measure absolute RGB change on the receiver, in 0–255 display values. Both update paths call the image pixel update. The extra tag calls `update_tag()`.

| Render data across calls | Extra tag | A to B | A to restored A |
|---|---|---:|---:|
| Retain | No | 0.118 | 0.077 |
| Retain | Yes | 0.260 | 0.070 |
| Rebuild | No | 21.541 | 0.033 |
| Rebuild | Yes | 21.540 | 0.077 |

The retained path looked almost frozen. An explicit tag alone was insufficient here. The film rebuilds render data and tags changes. Try the three-frame test on your own renderer before paying this price. These runs isolate a symptom in a particular generated-image workflow. [Frames and hashes](snapshot/cache.json) · [Probe generator](bar/reveals.py) · [Inspection](https://dlcksghl159.github.io/realism-lab/flow.html#cache).

## 1 · What would perfect transport look like?

We can prescribe a trajectory with an exact inverse. At any time, evaluate the original continuous pattern at the departure point. Compare this with repeated backtraces from a grid. Test hard edges alongside smooth spots and fine features. In the code all reference computations here are double precision.

Let A sample the departure point with bilinear filtering, B reverse the step and q be the current scalar. Every read is from a separate buffer. Corrected variants clamp the final value to the extrema of the four original donors.

```text
prediction       = A(q)
error estimate   = 0.5 × (q − B(prediction))
MacCormack       = clamp(prediction + error estimate)
BFECC            = clamp(A(q + error estimate))
```

This is the distinction between applying an error after the prediction and correcting the input before another transport. See [Selle et al.](https://www.andyselle.com/papers/7/maccormack.pdf) for error correction and limiting, [GPU Gems 38](https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu) for a GPU formulation and [GPU Gems 3, chapter 30](https://developer.nvidia.com/gpugems/gpugems3/part-v-physics-simulation/chapter-30-real-time-simulation-and-rendering-3d-fluids) for a volume implementation. A donor clamp restricts extrema. It does not guarantee conservation or make a returning path reversible.

Average the field MAE at ¼, ½, ¾ and the end of a trajectory. Also report return error, drift and overshoot. One trial combines size, step count, pattern and trajectory. The initial suite has three sizes from 64² through 256², 12/48/144 steps, four patterns and two trajectories (translation and a returning twist). The second suite uses 80², 160², 240², 16/64/128 steps, new fields, a different translation and a reversible shear. Each has 72 cases. The [first plan](transport-plan.md) preceded the two-pass run. The [three-pass follow-up](correction-plan.md) repeated those cases and specified the fresh ones.

| Comparison | Initial wins | Median reduction | Fresh wins | Median reduction |
|---|---:|---:|---:|---:|
| Limited MacCormack against bilinear | 49 / 72 | 4.26% | 62 / 72 | 23.08% |
| Limited BFECC against bilinear | 66 / 72 | 41.34% | 72 / 72 | 60.14% |
| Limited BFECC against limited MacCormack | 67 / 72 | 30.35% | 68 / 72 | 36.67% |

The first two-pass test missed its 15% threshold. At 256² with only 12 translation steps it **increased error on stripes by 75.16%**. The unbounded two-pass control had excursions as large as 0.638 beyond the permitted unit range. BFECC also had a 22.38% worst regression in the earlier set. A successful fresh suite earns a test in context. [Original rows](snapshot/transport.csv) · [Repeat](snapshot/correction-repeat.csv) · [Fresh](snapshot/correction-fresh.csv).

### Cost of the analytic field

One WebGL 2 scalar in R32F, periodic boundaries, manual four-donor reads. These shaders evaluate the known trajectory. The sampled velocity case below uses different inputs. Three hardware Chromium sessions on one RTX 4060, six balanced orders, 24 warm-up rounds, 1,296 retained time queries in batches of four updates. The table divides batch time by four. Each method/size cell has 216 observations. Values are **median / nearest-rank p95 milliseconds**. [Timing plan](transport-gpu-plan.md) · [Shader](../../docs/dye.js) · [Results](snapshot/gpu-stats.json).

| Grid | Bilinear | Limited MacCormack | Limited BFECC |
|---|---:|---:|---:|
| 512² | 0.019 / 0.050 | 0.050 / 0.134 | 0.065 / 0.172 |
| 1024² | 0.063 / 0.163 | 0.167 / 0.451 | 0.250 / 0.679 |

At 1024² the paired median ratios for BFECC were 3.54× the baseline and 1.28× MacCormack. Comparing all cells of 288 validation fields against CPU implementations gave worst mean absolute discrepancy 1.01 × 10⁻⁶ and peak 0.000441. These timings exclude the rest of a renderer, presentation, the velocity solve and readback. A small median does not reserve that time on a mobile GPU.

## 2 · The pour

Use the film's 30 Hz recipe, including 60 warm-up steps and 540 displayed fields. The forcing terms apply new color and a small return to a static bed. To avoid scoring one sampled solver against another, follow each query backward through every discrete step in continuous coordinates. Accumulate the surviving fraction of each source term. The [reference](crema_reference.py) is exact for the chosen discrete characteristics up to numerical error. It still shares the motion model. We also checked all 540 quantized production bakes.

At dye frames 0, 90, 180, 240, 270, 300, 420 and 539, evaluate a common 128 × 128 lattice snapped to the containing grid centers inside radius 0.95. Measure the core separately at radius ≤ 0.28. The [cup rule](crema-plan.md) required six wins, at least 10% median reduction and no region worsening by more than 5%. The primary grid was 512². The same frames along one trajectory are correlated.

| Bounded BFECC vs bilinear | Whole reduction | Core reduction | Outer reduction |
|---|---:|---:|---:|
| 128² | 38.45% | 76.29% | 36.39% |
| 256² | 51.96% | 57.93% | 51.62% |
| 512² | 40.76% | **−38.56%** | 41.53% |

The 512² version improved all eight whole-field checks and failed the regional guard. Limited MacCormack at 512² also lost in the core (34.70% worse). [Measurements](snapshot/crema.json) · [Reference and sample grids](snapshot/crema.zip).

## 3 · Find the return point

For a displacement d which varies over the grid, the departure map is `D(q) = q − d(q)`. The point reached from p satisfies `q = p + d(q)`. The original reverse estimate used `p + d(p)`. Leave the main backtrace and the irreversible forcing alone. In the reverse pass start with that estimate and perform exactly two iterations.

```text
q₀ = p + d(p)
q₁ = p + d(q₀)
q₂ = p + d(q₁)
return residual = D(q₂) − p
```

Sample the displacement bilinearly at fractional points. Large gradients, folds and solid boundaries can break this iteration. Track the residual, try shorter steps and compare to the cheap path. Evaluate the old trajectory plus two related stresses, one reversing spot strengths and the other using 1.4× strength and 1.25× orbital frequencies. [Fixed-point plan](inverse-plan.md).

| Refined vs original BFECC | Whole reduction | Core reduction | Wins in core |
|---|---:|---:|---:|
| Film field | 56.90% | 95.89% | 8 / 8 |
| Reversed spots | 46.42% | 90.75% | 8 / 8 |
| Stronger spots | 59.60% | 94.40% | 8 / 8 |

These relative gains compare small scalar errors. What survives rendering? Freeze frame 240, apply the same grain, clip and quantize to 16 bits, then render five 1536 × 864 close-ups. Against the continuous trace, MAE in the fixed 660 × 278 crop was **0.807** for bilinear, **0.451** for limited MacCormack, **0.475** for bounded BFECC and **0.076** for the refined reverse pass, on a 0–255 scale. Most of that image changes very little. Keep the [lossless crops and full renders](https://dlcksghl159.github.io/realism-lab/flow.html#cup) in mind when deciding if an effect is worth its cost. [Field results](snapshot/inverse.json) · [Image scores](snapshot/crema-image.json).

The main film keeps the original bounded BFECC. The later method is available in the skill and the controlled comparison. The film is evidence of the design in motion, with no claim to demonstrate the later correction.

## 4 · A pixel can jump while the mean looks fine

The portable [WebGL 2 pass](../../skills/realism-lab/scripts/advect.mjs) takes a periodic scalar field and an RGBA32F grid. RG holds displacement in texels per step. BA multiplies and adds after transport. Use `[1, 0]` in BA for passive transport. The [API example](../../skills/realism-lab/references/evidence.md#scalar-transport-in-webgl-2) includes a one-texel test.

During the [sampled-field verification](inverse-gpu-plan.md) an absolute coordinate implementation exceeded the 0.01 peak discrepancy limit on hardware. We crossed absolute vs relative addressing with rounding vs truncation of wrapped indices, on the movie and a fresh 257 × 193 checkerboard. Two backends × four variants × 68 cases = 544 comparisons. [Factorial plan](offset-plan.md) · [All cases](snapshot/offsets.csv) · [Inspect the masks](https://dlcksghl159.github.io/realism-lab/flow.html#subpixel).

| Addressing on tested RTX 4060 | Failed movie fields | Failed checker steps | Peak checker difference |
|---|---:|---:|---:|
| Add displacement to the pixel index in float | 9 / 12 | 18 / 56 | ≈ 1.0 |
| Split integer origin and fractional displacement | 0 / 12 | 0 / 56 | 2.98 × 10⁻⁸ |

The wrap rounding change alone left failure counts unchanged. SwiftShader passed every variant. A software test can miss a hardware-specific numerical failure. Keep the donor origin and fractional offset consistent. Test nearly stationary **negative** offsets, odd dimensions and the wrap seam. [Observed backend details](snapshot/offsets.json) · [Summary](snapshot/offsets-stats.json).

## 5 · What does the more accurate return pass cost?

These timings use a sampled displacement field. The earlier shader computes its trajectory analytically. In each of three new hardware Chromium sessions on one RTX 4060, run all six method orders evenly. After 24 warm-up rounds per size, time four successive updates per query and divide by four. Keep all 1,296 time queries. Use a resident frame-240 input and two output textures. Exclude the velocity solve, transfers, presentation and readback. [Timing protocol](inverse-gpu-plan.md) · [126 field checks](snapshot/advect-fields.csv) · [Timing ledger](snapshot/advect-times.csv) · [Summary](snapshot/advect-stats.json).

Each cell shows the median and nearest-rank p95 GPU milliseconds per scalar update. Ratios are medians of matched ratios before rounding.

| Grid and session | Bilinear | Bounded BFECC | Two iterations | Iterated / bounded |
|---|---:|---:|---:|---:|
| 512² · 1 | 0.0284 / 0.0617 | 0.0914 / 0.2048 | 0.1518 / 0.3410 | 1.659× |
| 512² · 2 | 0.0285 / 0.0545 | 0.0914 / 0.2476 | 0.1516 / 0.3034 | 1.656× |
| 512² · 3 | 0.0273 / 0.0581 | 0.0892 / 0.2045 | 0.1498 / 0.3845 | 1.663× |
| 512² · all | 0.0279 / 0.0586 | 0.0913 / 0.2179 | 0.1517 / 0.3407 | 1.659× |
| 1024² · 1 | 0.1189 / 0.2368 | 0.4826 / 0.7895 | 0.7133 / 1.8916 | 1.438× |
| 1024² · 2 | 0.1184 / 0.9818 | 0.4756 / 3.6247 | 0.6834 / 4.2148 | 1.302× |
| 1024² · 3 | 0.1210 / 0.6292 | 0.4732 / 3.4949 | 0.6700 / 3.5538 | 1.331× |
| 1024² · all | 0.1190 / 0.6341 | 0.4771 / 3.5208 | 0.6834 / 3.5983 | 1.318× |

The worst mean absolute difference from the CPU reference was 3.315e-08 and the largest single difference was 4.768e-07. At 1024², **0 of 3 sessions** met both goals (median ratio at most 1.25×, refined p95 below 0.5 ms). The proposed cost criterion failed. Keep this pass optional and test it on the target device.

## Reproduction

Run commands at the root, in a scratch checkout for the generators. See [dependencies and quick replay](README.md#replay-without-a-renderer). The CPU field runs use NumPy. Prepare the [film bakes](bar/README.md) before the cup reference.

```sh
python studies/light/transport.py --run
python studies/light/correction.py --run
python studies/light/crema_reference.py
python studies/light/crema.py --write
python studies/light/inverse_inputs.py
python studies/light/inverse.py --write
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P studies/light/bar/comparison.py -- --device OPTIX
python studies/light/crema_image.py --pack
```

For cache verification run [reveals.py](bar/reveals.py) with `--probe`, once with neither switch, once with `--persist`, once with `--no-tag` and once with both. Then run `python studies/light/cache_test.py --write --decode`. The ordinary reveal images are separate renders.

Use an otherwise idle GPU for timing. Test the reported backend. Chromium can fall back to software. The profile and verification commands use the pinned Playwright install described in the [guide](README.md).

```sh
python studies/light/prepare_gpu.py
node studies/light/profile.mjs
python studies/light/gpu.py --live-cache
python studies/light/prepare_advect.py
node studies/light/advect.mjs --software
node studies/light/advect.mjs --check
node studies/light/offsets.mjs
python studies/light/offsets.py --live-cache
node studies/light/advect.mjs
python studies/light/advect_stats.py --live-cache
```

The timing commands write local results. Keep measurements from another adapter alongside these data and record the backend, query rejection rules, problem size and batch length. In-engine validation should include a second moving surface and the actual presentation path.
