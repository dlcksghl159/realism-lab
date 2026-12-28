# What happens at the foot of the machine?

| [![The wind-up beetle in profile with only the studio environment.](../../docs/media/moon/mirror-dry.webp)](../../docs/media/moon/mirror-dry.webp) | [![The feet and luminous eye both reflect sharply.](../../docs/media/moon/mirror-plane.webp)](../../docs/media/moon/mirror-plane.webp) |
| --- | --- |
| **Probe only** · The beetle has a contact shadow. | **Sharp mirror** · The detail continues below the foot. |
| [![A uniform filter blurs both the eye and the feet.](../../docs/media/moon/mirror-fixed.webp)](../../docs/media/moon/mirror-fixed.webp) | [![The foot has a crisp reflection which spreads out toward the eye.](../../docs/media/moon/mirror-coat.webp)](../../docs/media/moon/mirror-coat.webp) |
| **One assumed height** · Look just below the right foot. | **Height and angle** · A sharp contact and a soft eye. |

Four WebGL captures with the same camera, light, pose, focus and exposure. Open the images to see the front feet. The color images illustrate the trade. We scored a separate linear signal that has a reference.

## How far does the blur travel?

The virtual eye sees a straight ray through the receiver to a bright object. Perturbing the normal on the receiver only changes the part of the path **after** that bounce. A source nearly in contact with the board has little room to spread.

Let the source be `h` above the board and the eye `H` above it. By similar triangles, `h / (h + H)` of the unfolded ray lies beyond the receiver. Near image center, a small normal slope along the plane of incidence rotates the reflection by about twice that slope. In the perpendicular direction the angular change also scales with the view cosine.

For one-axis Gaussian slope deviation `s` and a focal length of `f` reflection pixels, try these standard deviations.

```text
major = 2 f s h / (H + h)
minor = major * cosine(view, normal)
```

Our [reusable filter](../../skills/realism-lab/scripts/coat.glsl) asks the mip chain to approximate the minor width. The effective width of a box mip with bilinear reconstruction is about half a texel at that level. Four taps extend it along the major axis with weights 1, 3, 3, 1 over 8, at offsets −3, −1, 1, 3 times `sqrt((major² − minor²) / 3)`. The extra variance is exactly the difference between those squared widths before discrete sampling. This is an approximation to the image footprint.

For related approaches see [Franke and collaborators on tracing glossy cones in screen space](https://www.tobias-franke.eu/publications/hermanns14ssct/) and [Unity’s planar probe controls](https://github.com/Unity-Technologies/Graphics/blob/master/Packages/com.unity.render-pipelines.high-definition/Documentation~/Planar-Reflection-Probe.md). Our experiment has a dedicated mirror view with a known receiver.

## Against a continuous signal

[Plan](polish-plan.md) · [Exact directions and GPU probe](polish.mjs) · [Scores and exceptions](polish.json)

The [reference](polish-runs.json.gz) draws a deterministic disk of 131,072 normal slopes per setup with the desired Gaussian radius distribution. Reflect a ray about each normalized tilted normal, intersect a horizontal plane at the specified height, and project into the mirror camera. Evaluate three sinusoidal signals there. Average cosine and sine separately to recover all 16 phases without tracing them again. Four of 3,145,728 direction evaluations missed the plane, one at each height under the roughest 18° case. No accepted hit went beyond the test image.

The input is a 512² linear RGB8 image of the same signals centered on the mirror axis. The GPU builds the mip chain. Each scalar difference compares the readback in [0, 1] to the continuous average. There are 5,760 measurements per method. Changing phase or panel height reuses directions. These are structured comparisons.

| Mean absolute error | Sharp | Assumed 6 cm | Height only | Height and angle |
| --- | ---: | ---: | ---: | ---: |
| All | .1250 | .1079 | .0328 | **.0134** |
| 0.15 cm | .0076 | .2212 | .0088 | .0063 |
| 1.5 cm | .0852 | .1361 | .0421 | .0141 |
| 6 cm | .1785 | .0431 | .0431 | .0173 |
| 18 cm | .2287 | .0313 | .0373 | .0157 |
| 95th percentile, all | .4529 | .4363 | .1444 | .0531 |

These are GPU-requested Chromium 145 results. The selected method had the smallest mean in all four browser configurations. On **11 of 120** angle, height, slope and period combinations in this run, the fixed assumption beat the four taps. At 18°, slope 0.035, 1.5 cm height and 8 px period, errors were .0096 fixed and .0166 with four taps. At the highest panel the *isotropic* height estimate also lost to fixed on average. A single mean conceals both effects.

## Taking it into a game

The [reflected camera](../../web/moon/mirror.js) clips the underside in the shader and hides the tabletop. It stores height in alpha, saturating at 64 cm, then uses level zero for height and filtered mips for reflected RGB. [Shading](../../web/moon/metal.glsl) replaces a fraction of the environment reflection. The first draft dimmed the mirror with the studio environment a second time. The corrected version leaves the reflected night lighting intact.

One early profiling pass on an RTX 4060, Chromium 145, D3D11, 1,440 × 820 with 4× MSAA used 60 GPU timer queries per fixed view after five warmups. Approximate median render times were 2.39 → 2.88 ms close, 2.60 → 3.41 ms at play distance and 3.30 → 6.76 ms for a wide shot. Draw calls in the wide shot rose from 133 to 197. These are exploratory measurements from a prototype, ordered off then on. No simulation, HUD or human interaction was timed. Use the [guide](../../skills/realism-lab/references/environment.md#reflections-at-contact) to decide where the extra pass pays for itself.

The real scene has occlusion, off-axis views, a reduced mirror grid and a chosen mapping from game roughness to slope. Height can change abruptly at a silhouette. Filtered mips can mix unrelated depths. No image in the table proves the accuracy of a lacquer model.

## Reproduce

Run `python -S studies/moon/polish_score.py` for the four archived captures. For a fresh comparison install the pinned npm dependencies and the Playwright browsers. Run `node studies/moon/polish.mjs` in Chromium, then set `LAB_ENGINE` to `firefox` or `webkit`. For the D3D11 request run Chromium with `LAB_GPU=1`. The script compares the recorded version and output bytes. A different driver can legitimately round differently. To keep a new capture use `--write` in a disposable checkout and compare the scores.
