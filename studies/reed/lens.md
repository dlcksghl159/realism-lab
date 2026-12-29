# Same bird, different lens?

[Adjust the aperture](https://dlcksghl159.github.io/realism-lab/reed/bench.html#lens) · [Scrub the dive](https://dlcksghl159.github.io/realism-lab/reed/bench.html#water) · [Plan and follow-ups](optics-plan.md) · [Portable calculation](../../skills/realism-lab/scripts/optics.mjs)

| Landscape reference | Portrait with a fixed vertical gate | Portrait with a short-side gate |
| --- | --- | --- |
| ![The reference has wide discs behind the bird](horizontal.webp) | ![Smaller discs and more visible reeds](vertical.webp) | ![The larger discs return behind the same bird](corrected.webp) |

All three pictures use the middle 720 × 720 pixels, with the normal grade and grain. Look at the bright points above the bill. The eye stays in place while the background changes. These WebP previews illustrate the result. We used the render buffer for the measurements.

## Which dimension stays fixed?

The player sets a 235 mm lens. Our perspective camera preserves the angle across the short side of a virtual 24 mm gate. The long dimension grows with the viewport. The original defocus code inferred focal length from the vertical field of view assuming the height was always 24 mm. Rotating a 1,280 × 720 view into portrait made that code see **132.19 mm**. The actual camera continued to frame the bird as before.

We chose a short-axis gate for **both** framing and defocus. A different game might preserve the horizontal field or crop a fixed sensor. Keep the two calculations in agreement with that choice.

The [GPUOpen thin-lens approximation](https://gpuopen.com/manuals/fidelityfx_sdk/techniques/depth-of-field/) gives a radius across the image plane. We multiply it by pixels per millimeter. For focal length `f`, focus distance `s`, axial depth `z` and f-number `N`, the unsigned radius before limits is

```text
(f / (2 N)) × f × |z − s| / (z × (s − f)) × pixels_per_mm
```

At f/6.3, the near eye was 1,828.49 mm along the camera axis. A point 4,500 mm from the camera gave a radius of 48.99 pixels in landscape, 25.89 with the old portrait calculation and 48.99 with the corrected one. The measured effect at the eye was near zero. We verified the radii against a second construction using image distances and sampled the [shader](../../web/reed/develop.glsl) in a separate pixel pass. The shader returns the radius after clamping, encoded to 0.001 pixel.

The real-time renderer focuses on one eye marker, even if the other is more visible. It draws the bank, bird and closest reeds separately. It limits the bank blur to 9.6% of the short edge and the bird's own blur to 0.6%. It uses a minimum bank blur and a fixed depth for the near reeds. It integrates a small disk of mipmapped samples and adds soft points at selected blade tips. The aperture comparison keeps exposure fixed. The model omits breathing, aberrations, actual aperture blades and the detailed mixture of foreground and background rays. See [GPU Gems on foreground edges](https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-28-practical-post-process-depth-field).

## Changing the lens math was only the first fix

At 1.220 s we matched the 720-square center. We checked an eye, the bill and a contact marker. The projected coordinates matched within 0.00001 px. For differences we disabled grain and the screen-relative grade. We averaged absolute channel differences over the first 719 rows and columns in the readback array, leaving room for one neighbor on each axis. Rows start at the bottom. We also checked two 64 × 280 strips near the sides and a 35 × 35 square centered on the eye. All values are in 8-bit code units.

| Stage at 1,280 × 720 and its transpose | Range of orientation differences over 16 settings |
| --- | ---: |
| [Old gate and sampling](optics.csv) | 2.027–4.586 |
| [Short-side gate alone](optics.csv) | 0.713–3.817 |
| [Revised pass sizes and water offset](revised.csv) | 0.030–0.589 |
| [Centered targets with border](physical.csv) | 0.002–0.007 |

Four focal lengths (105, 175, 235 and 319 mm) crossed four apertures (f/3.5, f/6.3, f/11 and f/22). The final landscape blur switch changed the bank strips by 4.263–11.915 codes, compared with 0.000–0.002 near the eye. At 235 mm and f/6.3 the average absolute difference between neighbors in the strips fell from 1.269 to 0.143 with blur. A smaller number here indicates less local variation. It cannot tell us that the background looks good.

[Isolating passes](grid.csv) exposed two other causes. At 105 mm and f/22, changing just the bank dimensions from 52% to 50% lowered the strip difference from 2.894 to 0.105. Expressing the ripple offset in short-axis units corrected a shift in the water. Those changes reduced the central difference at this size to 0.030. **Four of twenty** [additional views](sizes.csv) got worse. A 422 × 195 buffer places one center between pixels and the other on a pixel. Reversing those axes changes the sampling phase.

## Give the filter room

[The revised projection](../../web/reed/wetland.mjs) makes both axes multiples of a power of two so the center remains between texels through selected mip levels. We expand the projected view around that center, then map the active crop back into the padded texture. The border includes the maximum blur radius plus two pixels on each edge. Bright point visibility and reflected UVs account for the different target sizes. The lighter rendering option keeps the centered allocation and omits the extra border.

| Swapped viewports | Original grid | Revised ratios | Centered | With border |
| --- | ---: | ---: | ---: | ---: |
| 1,920 × 1,080 | 1.722 | 0.245 | 0.025 | 0.005 |
| 1,366 × 768 | 2.147 | 1.841 | 0.205 | 0.124 |
| 844 × 390 | 2.583 | 3.738 | 0.079 | 0.069 |
| 926 × 428 | 3.243 | 3.500 | 0.101 | 0.074 |
| 1,024 × 768 | 1.668 | 0.170 | 0.086 | 0.004 |
| 1,534 × 864 | 1.751 | 1.736 | 0.164 | 0.134 |
| 1,170 × 540 | 1.737 | 2.404 | 0.119 | 0.098 |
| 1,278 × 718 | 2.034 | 0.492 | 0.025 | 0.004 |

[All 128 rows](padded.csv) use the short-side gate. Each cell averages four views, with 105 and 235 mm lenses at f/6.3 and f/22. Each of the 32 padded cases improved on its initial grid. The first five dimensions had informed the follow-up. The final three were new. The metric rewards consistency even when both views are equally blurry. Inspect the pictures too.

At 1080p, bank, foreground, bright points and mirror targets together grew from 1,700,352 pixels with the revised ratios to 2,413,056 with the border. This counts base dimensions, excluding mip chains, MSAA, depth and overdraw. [Synchronized full draws](overdraw.csv) took the following median and 95th percentile times, in milliseconds.

| View | Revised ratios | Centered | With border |
| --- | ---: | ---: | ---: |
| 1,366 × 768 | 2.8 / 3.7 | 2.8 / 3.5 | 2.8 / 3.6 |
| 1,920 × 1,080 | 3.6 / 4.2 | 3.6 / 4.6 | 3.7 / 4.8 |

Each size used the six orders of the three conditions. Each run had six setup draws and 20 measured draws of a moving bird on the perch, giving 120 samples per cell. We waited on a one-pixel read from the final buffer each time. The test used Chromium 145 via D3D11 on an RTX 4060. These are isolated draws on one desktop. They exclude target resizing, UI, display and the first six frames after a change.

## What should the river reflect?

We placed a bright sphere of radius 13 mm at 28 mm above or below the water plane. Only the mirrored camera could draw it. We recorded a reference with the probe hidden, then counted pixels with any changed RGB channel in the 674 × 450 reflection and the 1,200 × 750 image. Here are the [initial probe results](water.csv), before correcting a separate offset in the spray.

| Probe and shot | Mirror without clip | Mirror with clip | Final without clip | Final with clip |
| --- | ---: | ---: | ---: | ---: |
| Below, entry | 688 | 0 | 5,046 | 0 |
| Below, exit | 644 | 0 | 931 | 0 |
| Above, entry | 677 | 677 | 6,068 | 6,073 |
| Above, exit | 641 | 641 | 6,368 | 6,373 |

Repeated controls had zero changed pixels. Changing from the sky-color approximation to a clipped mirror altered at least one channel by eight or more codes on 770,730 final pixels at entry and 564,025 at exit. That comparison measures the extent of a change. The hidden marker tests whether the change respects the water plane.

The reflection uses a [second camera and oblique clip](../../skills/realism-lab/references/mirror.md), a surface slope, a Fresnel-like weight and an edge fade. The surface approximates reflected light above water. It has no underwater refraction. We tested 7.737 and 7.913 s with a fixed focus distance of 1,920 mm. The live comparison changes the composition as the bird moves.

## Where does the spray read the background?

The water surface and the drops have different materials. A [review for the film](pupil-plan.md) caught a texture lookup that still assumed the bank image occupied exactly one screen. Tilting the camera also revealed that the offset used the world normal's x and y components. The [revised material](../../web/reed/spray.mjs) transforms the normal to view coordinates, scales the offset by 1.3% of the short screen dimension, then maps the displaced lookup through the padded bank rectangle. The strength is an art choice.

We kept the drop and sheet geometry, its depth test and the opaque foreground. For a single-sample diagnostic draw we encoded each component of the view-space normal in 16 bits, then did the same for the old and current sample coordinates. We converted both addresses to full-size pixel displacements using the actual target dimensions. The reference is the fragment center plus the specified normal offset. Each pass used the same time, camera and draw order. The old address is saturated at the texture boundary. Quantization remains in the readback.

[Twenty-four views](drops.csv) cover 1,200 × 750 and 641 × 409, both orientations, camera rolls of 0° and 31°, and three moments in the spray. The 152,248 locations had per-view median errors of 8.79 to 24.53 pixels before and 0.0037 to 0.0071 pixels after. Peak error across the shots fell from 134.8229 to 0.0131 pixels. This checks address registration. The view normal is still a proxy for distortion, and the texture does not contain all the color behind the drop.

The [repeated marker test](registered.csv) leaves the mirror counts unchanged. In the final image at exit, the submerged marker without clipping changes 1,297 pixels. With clipping it changes zero. The above-water marker changes 6,283 and 6,284 pixels respectively. At entry the corresponding counts stay unchanged.

## Repeat

Use the setup for [the wing experiment](cadence.md#reproduce). Append `--d3d11` to request the backend used for these measurements. Output paths below keep new files separate from archived results. [Camera sweep](gate.mjs) · [Water probe](water.mjs) · [Color previews](proof.mjs)

```sh
node studies/reed/optics.mjs initial.csv
node studies/reed/optics.mjs --grid pass.csv
node studies/reed/optics.mjs --revised ratios.csv
node studies/reed/optics.mjs --sizes extra.csv
node studies/reed/optics.mjs --sizes --pad sizes-and-padding.csv
node studies/reed/optics.mjs --pad padded-lens.csv
node studies/reed/overdraw.mjs cost.csv
node studies/reed/drops.mjs spray.csv
node studies/reed/mirror.mjs markers.csv
```
