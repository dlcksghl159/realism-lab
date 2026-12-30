# Why does the glint run backward?

A bright fleck crosses a pond in the right direction until the camera pans. Freeze the camera, keep simulation time advancing and mark a crest. Next freeze time and move only the camera. Use a flat color pass, a slope pass and a highlight pass. Each can lose a different part of the motion.

[Overview](README.md) · [Crests and normals](crest.md) · [Grid solver](tank.md) · [Calculation](check.py)

## Follow one short wave

Use the stripe from [the normal test](crest.md#light-the-same-shape) by itself. Measure distance `x` along its travel direction. It is an authored sinusoid with speed 1.8 m/s, wavelength 0.20 m and amplitude 0.006 m.

```text
θ = (2π/λ) (x − c t)
h = A sin(θ)
m = ∂h/∂x = (2πA/λ) cos(θ)
```

Six millimeters might be safe to omit from a distant silhouette. The slope still reaches 0.1885, a tilt of 10.7°. Separate three sampling decisions.

| Stage | Sample spacing | What to inspect |
| --- | --- | --- |
| Mesh or 2D outline | World distance along an edge | Does the silhouette still touch the post? |
| Slope or normal texture | Cell or texel spacing in surface units | How large is the gradient after differentiation? |
| Final image | Surface covered by one pixel and one exposure | What range of reflected light arrives inside the sample? |

[Finch, GPU Gems §§1.2–1.3](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models) separates geometry and texture detail and fades waves by local edge length. [Bruneton, Neyret and Holzschuch, §3](https://diglib.eg.org/items/fb727c69-2be2-4edd-833e-f7a9baea9b63) carry progressively smaller structure from positions to normals and then a distribution of slopes for reflection. Those choices serve different targets. Replacing geometry with normals loses contact and silhouettes. Replacing unresolved slopes with a single normal loses variation in reflected light.

## Read the slope

Take a central difference of heights spaced `dx` apart. Substituting the sine into `(h(x+dx)−h(x−dx))/(2dx)` gives the exact slope multiplied by `sin(δ)/δ` where `δ = 2π dx/λ`. Measure the ratio of root mean square slopes over 128 evenly spaced initial phases.

| Samples per wavelength | Slope amplitude retained |
| ---: | ---: |
| 2 | 0.00000 |
| 4 | 0.63662 |
| 8 | 0.90032 |
| 16 | 0.97450 |

At two samples per cycle both neighbors have the same height. A stripe can be present in the height image and completely missing in the normal. At four samples the [grid solver](tank.md#measure-speed-after-stability) had already slowed the axial wave. This separate test takes ideal heights and still loses 36% of slope amplitude.

For a procedural wave, carry its analytic derivative. For a sampled sheet, divide by the actual distance between taps, including the level of the texture being read. Use signed heights in linear units. Plot the slope in both axes before normalizing. A gain tuned to one wavelength will overcorrect another. The two-sample zero cannot be recovered by multiplying the result.

## Shade a strip of water

Does an **exactly averaged slope** give the right glint? Use a one-dimensional box footprint `w` wavelengths wide, centered at phase `θ`. Integrating the cosine gives

```text
mean slope = m(θ) sin(πw)/(πw)
```

Consider a simple scalar highlight `L(m) = max(0, cos(atan(m) − β))¹²⁸`. Angles run from up toward the negative travel axis. The tilt `β` picks the winning normal. Hold the light and view fixed over the pixel. This isolates the nonlinear shading operation. It omits masking, visibility, Fresnel, the shape of a real emitter and tone mapping.

At each of 128 evenly spaced center phases, estimate mean light using 1,024 uniformly spaced subinterval midpoints. Halving that count changed each reference by less than 0.000002. Compare four cheaper estimates. The first shades the center. The second shades the exact mean slope. The other two average light from equally spaced midpoints. Entries are mean absolute errors on a 0–1 light scale.

| β (°) | Cycles per pixel | Center | Mean slope | 4 light samples | 8 light samples |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | 0.25 | 0.1164 | 0.0851 | 0.0048 | 0.0012 |
| 0 | 1.00 | 0.2758 | 0.5643 | 0.0730 | 0.0019 |
| 0 | 2.00 | 0.2758 | 0.5643 | 0.2758 | 0.0730 |
| 10 | 0.25 | 0.0619 | 0.0507 | 0.0026 | 0.0006 |
| 10 | 1.00 | 0.3881 | 0.2417 | 0.0411 | 0.0002 |
| 10 | 2.00 | 0.3881 | 0.2417 | 0.1156 | 0.0411 |

At one complete cycle the slope averages to zero. For `β = 0°` the filtered normal points directly into the highlight everywhere, giving 1. The integrated light is only 0.4357. Tilt by 10° and the same shortcut beats the center sample. A change in light direction reverses the choice.

The four-sample result also has a trap. At two cycles per pixel the midpoints are half a wavelength apart. Their slopes alternate signs. At `β = 0°` both signs give identical light, so all four evaluations effectively measure the same brightness. A different phase changes that brightness. Shift the sampling pattern as well as increasing its size. For a production material, test a distribution of unresolved slopes against supersampled light in several directions. Our lobe cannot calibrate a roughness slider.

## Ride along with the camera

Let one image location track `x = vt + x₀`. Its signed crossing rate is `f = (c − v)/λ` cycles per second. A positive sign here describes waves moving forward relative to that location. For uniform sample rate `F`, replacing `f` by `f + nF` for integer `n` changes each sampled phase by an integer number of cycles. Fold the rate to `[−F/2,F/2)` to find the apparent low frequency. See [pbrt, §§8.1.3 and 8.1.5](https://www.pbr-book.org/4ed/Sampling_and_Reconstruction/Sampling_Theory#Aliasing) for the sampling theorem and its limits in rendering.

We compared the original and folded sine values for two seconds per row, including a phase offset of 0.37 rad. They agree within 10⁻¹⁰. The last column is amplitude retained by averaging the **height** over a centered half-frame exposure of duration `T = 1/(2F)`. We checked `sin(π f T)/(π f T)` against 512 time samples per frame.

| Footprint speed (m/s) | Rate (Hz) | True f (Hz) | Folded f (Hz) | Exposure gain |
| ---: | ---: | ---: | ---: | ---: |
| +0.0 | 30 | +9.0 | +9.0 | 0.9634 |
| -2.4 | 30 | +21.0 | -9.0 | 0.8103 |
| -2.4 | 60 | +21.0 | +21.0 | 0.9504 |
| +1.8 | 30 | +0.0 | +0.0 | 1.0000 |
| +2.4 | 30 | -3.0 | -3.0 | 0.9959 |

The second row keeps 81% amplitude while aliasing backward. At +1.8 m/s the camera tracks one phase, so the gain has its limiting value of one. In the last row the camera genuinely overtakes the wave. Two rows look reversed. Only one changes sign when the sample rate doubles. A 60 Hz simulation can still be displayed at 30 Hz. Test the delivered frames.

The highlight contains frequencies absent from the height. At zero tilt the response is even in slope and repeats twice per wave. Even the stationary 9 Hz stripe can put an 18 Hz component into a 30 Hz image. [Podee and colleagues, SIGGRAPH 2019](https://history.siggraph.org/wp-content/uploads/2021/10/2019-50-Podee_Temporal-and-Spatial-Anti-Aliasing.pdf#page=1) address both spatial wave bands and time integration of reflected light. The exposure calculation above covers a single linear sine.

## Take it to a game

1. **Side view.** Sweep the camera by a fraction of a screen pixel a frame. Draw the collision line, the rendered outline and a glint mask separately. Lock the pattern to world coordinates. If only the outline jumps, inspect [sprite and camera rounding](../pixel/).
2. **Perspective.** Estimate phase change across both axes of one pixel from the unwrapped phase. Divide by `2π` to get cycles per pixel. At grazing angles, include foreshortening and local stretching. Fade unresolved geometry gradually. Keep a wave’s slope contribution only once as it changes representation. Test a zoom in both directions.
3. **Motion.** Record the projected positions of a fixed point, a moving label and a crest. Repeat at two presentation rates with and without temporal accumulation. Check disocclusion and history rejection at the bank. A motion vector for a vertex cannot describe every glint moving across it.

[Replay every table](README.md#reproduce)
