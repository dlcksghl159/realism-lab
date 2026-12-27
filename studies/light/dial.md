# Four ways a pressure gauge can lie

[Inspect the glass](https://dlcksghl159.github.io/realism-lab/light.html#glass) · [Inspect the lettering](https://dlcksghl159.github.io/realism-lab/light.html#marks) · [All experiments](README.md)

The first espresso machine had a nearly black face under a clear cover. Removing the cover made it readable and also removed the reflection at its edge. We followed the failure from a small bench to the final camera move. The winner changed with the source, reference and question.

## 1 · The shadow under the glass

Light reaching the dial may pass through a refractive cover before returning to the camera. Suppressing refractive caustics in the renderer can lose that path. Test a matte object just behind the cover, then vary only how the cover interacts with shadow rays.

| Variant | What changed | First face error | Refined face error |
|---|---|---:|---:|
| `solid` | Clear cover, refractive caustics disabled | 147.565 | — |
| `absent` | Remove the cover | 18.305 | — |
| `bypass` | Keep the reflection and camera path, skip the cover on shadow rays | 12.716 | 6.120 |
| `thin` | Straight transmission with a tint and Fresnel loss on shadow rays | 12.207 | 6.557 |
| `path` | Ordinary refractive path tracing | 10.725 | 4.781 |
| Reference disagreement | Difference between the two reference seeds | 17.282 | 3.590 |

**Scale.** Each number is a median across nine cells. The [bench](bar/dial.py) holds one machine under three lights at three camera angles. We score mean absolute error (MAE) of display RGB in 0–255 units against the mean of two undenoised displayed images. Averaging after the display transform changes the question. The mask is a pinhole projection onto the nominal dial plane, radius 29 mm with a separate 24–29 mm rim. The refracted image can move inside this fixed mask.

**Construction.** For index n = 1.47 in air, use `F₀ = ((1 − n) / (1 + n))²`. At each of two interfaces the proxy transmits `tint × (1 − F₀)` along the shadow ray. Other rays keep the original shader. [Node construction](bar/finish.py). This ignores the angle dependence of Fresnel, curvature, path bending, focusing and internal reflection. A single sheet has a different interface count.

**First run.** 63 images at 640 × 360. Each candidate uses 64 samples per pixel and denoising. Two 1,024-sample references retain the glass and ordinary refractive paths. The thin approximation beat the blocked case and the missing cover in all nine cells. It beat bypass in seven. The disagreement between references exceeded the apparent advantage. [Plan](gauge-plan.md) · [Scores](snapshot/dial.json).

**More samples.** Repeat the three retained-glass candidates at four additional seeds. Raise each reference to 16,384 samples. These 126 additional renders yield five candidate seeds per cell including the original. Average candidate errors over seeds within a cell. Thin now beat bypass in just four cells. Neither was a consistent winner. Path beat thin in **9/9**, with a median paired advantage of **1.948** on the face and **6.850** at the rim. A median of paired differences need not equal the difference of medians. A separate 45-render check rebuilt the render data for the five initial alternatives. [Precision rule](gauge-precision.md) · [Full breakdown](snapshot/precision.json) · [Rebuild differences](snapshot/fresh.json).

## 2 · The switch that changed almost nothing

The next [transfer plan](sun-plan.md) used the actual room, the moving hand and camera, shutter, focus and 1.48° distant light. We reduced every frame to 320 × 180. Each of frames 20, 49 and 81 had three candidate seeds per method and two ordinary-path references at 65,536 samples per pixel. The film budget is adaptive with a ceiling of 160. The three moments come from the same shot.

| Treatment | Median display MAE | Interpretation |
|---|---:|---|
| Thin | 22.084 | Shadow-only proxy |
| Bypass | 22.491 | No shadow interaction |
| Path | 37.252 | Indirect clamp 10, glossy filter 1 |
| Open | 33.975 | Remove the clamp |
| Clear | **17.892** | Remove both clamp and glossy filter |
| MNEE | 74.998 | Enable the shadow caustic solver on the original lens |

The new reference pair still disagreed by 14.432. The isolated path test had no clamp or glossy filtering. Names alone hid this change. The 60-image [screen-space report](snapshot/sun.json) selected clear. This result says little about light energy within a noisy display pixel.

**Check whether the algorithm ran.** In this version of Cycles the [MNEE kernel](https://github.com/blender/blender/blob/v4.5.11/intern/cycles/kernel/integrator/mnee.h#L1013-L1018) checks for smooth shading on the caster. We had flat cap polygons. We marked the caps smooth and kept sharp rims, preserving all triangles and all 2,496 corner normal vectors. The [geometry check](bar/normals.py) runs before the repeat. Across 27 new images the median display response to the flag change was 34.10 with MNEE, 0.08 with thin and 0.13 with ordinary paths. MNEE gained 26.95 code values against its earlier configuration and remained worse than the alternatives. A working switch and a useful improvement are different tests. [Plan](smooth-plan.md) · [Decision](snapshot/smooth.json).

## 3 · A different winner in linear light

After seeing grain in the references we measured a different quantity. The first decision is still above. For the [linear check](energy-plan.md), render all seven variants, including the split-rim MNEE variant, into 32-bit float EXR. Use 63 candidate frames and six new references, two at 32,768 samples per moment. Keep only **full 4 × 4 blocks** inside the same nominal face mask. Each such block has 1,048,576 scheduled reference samples across the pair. Neighboring rays need not be independent.

Normalize by the mean channel value of the reference average. The table reports the median across the three frame means. Signed bias is candidate minus reference.

| Method | Relative MAE | Signed bias |
|---|---:|---:|
| Thin | **29.04%** | +17.50% |
| Bypass | 34.83% | +29.20% |
| Clear | 38.24% | −33.56% |
| Open | 56.04% | −35.12% |
| Path | 61.89% | −52.05% |

The other two methods trailed these five. The median paired gap between thin and clear was 9.20 percentage points. Thin passed the linear rule against clear. Even the best method has substantial bias. See [all methods and paired gaps](snapshot/energy.json).

A sensitivity check computes the mean of `(x − a)(x − b)` per channel and block, divided by the squared normalizer. For a fixed prediction x and independent references a and b with common expectation r, the *unnormalized* product has expectation `(x − r)²`. A finite estimate can be negative. This check also ranked thin first, with clear second. The normalizer shares samples with the references, and this calculation does not make display MAE unbiased. See [Whittle et al. on reference error](https://www.cl.cam.ac.uk/~rkm38/pdfs/whittle2017mc_error.pdf) and [PBRT on Monte Carlo integration](https://www.pbr-book.org/4ed/Monte_Carlo_Integration/Monte_Carlo_Basics).

### Which one went into the film?

The editor needs the moving shadow to stay legible. We rendered the two contenders at delivery resolution at frames 20, 40–44, 48–50 and 81. The [native crops](../../docs/media/light/edit) keep both treatments side by side. Reproject 12,892 sites on the nominal face. At 41, 42, 43 and 49 compare the middle sample against the mean of its neighbors. A changing shadow, refraction and a sweeping needle can all contribute genuine change. The four overlapping triplets are a diagnostic for breakup.

Thin had less residual at all four centers. Median **2.606 vs 3.027** in display units. The clearer ordinary path showed uneven patches in the shadow. We kept **thin** for this film. There is no high-sample full-HD ground truth, and the bench's better ordinary rim remains a cost of the choice. [Decision plan](transfer.md) · [Triplets](snapshot/edit.json).

## 4 · A second outline from an air gap

The letters on the machine had their own shadows. The back of **STEAM** was 1.112 mm off the panel. This is unrelated to refraction. We declared a backing for each of 30 stamps and measured signed gap along each local extrusion axis after evaluating the complete transform. Sample rear vertices and triangle centers. Require all samples within 0.02 mm air and 0.06 mm overlap. Target a small 0.015 mm overlap. These are shot-specific tolerances.

| Fix | Stamps passing | Samples | Worst air | Deepest overlap |
|---|---:|---:|---:|---:|
| Original | 4 / 30 | 13,096 | 2.707 mm | 0.024 mm |
| Rigid move using median gap | 22 / 30 | 13,096 | 2.060 mm | 0.637 mm |
| Conform bottle vertices | 23 / 30 | 13,096 | 0 | 0.115 mm |
| Also split at projected label folds | **30 / 30** | 16,532 | 0 | 0.0151 mm |

Fitting the vertices left the interiors of long triangles cutting the curved labels on seven bottles. Splitting at projected edges of the 64-sided carriers before projection addressed those sampled failures. The smallest sampled clearance on the visible fronts was 0.101 mm. We also moved the mark away and shortened the ray interval on purpose. Both must fail. Unsampled points may still differ. [Sampling plan](mount-plan.md) · [Reports](snapshot/mount.json) · [Read-only Blender tool](../../skills/realism-lab/scripts/relief.py) · [Scene-specific fix](bar/mount.py).

The released film uses the seated marks throughout. The earlier glass, transfer, liquid, light and reveal comparisons preserve their original states. Compare like with like inside each pair.

## Regenerate

Use a scratch checkout and the [counter setup](bar/README.md). The packers write into the checkout. All commands below run at the root. Here `render_bar_study` is a POSIX shell function. Substitute `CPU` for `OPTIX` for a CPU run. Different devices can produce different samples.

```sh
render_bar_study() {
  tool=$1
  shift
  blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P "studies/light/bar/$tool.py" -- --device OPTIX "$@"
}
render_bar_study dial
render_bar_study dial --precision
render_bar_study dial --fresh --conditions solid absent bypass thin path
python studies/light/gauge.py --pack
python studies/light/precision.py --pack
python studies/light/fresh.py --write
render_bar_study direct
render_bar_study direct --split
render_bar_study direct --energy
python studies/light/sun.py --pack
python studies/light/smooth.py --pack
python studies/light/energy.py --pack
python studies/light/energy.py --live-cache
for mode in thin clear
do
  render_bar_study film --name "trial-$mode" --opening "$mode" --frames 20 40 41 42 43 44 48 49 50 81
done
python studies/light/transfer.py --pack
render_bar_study mount --refine 0
render_bar_study mount --refine 1
python studies/light/mount_scores.py --pack
render_bar_study print_test
```

The fast replay uses packed lossless crops or block inputs for the main comparisons. The fresh-data audit uses the original frames and its published scalar table. Keep the [raw control settings](bar/direct.py) with any reimplementation.
