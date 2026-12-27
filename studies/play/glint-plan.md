# Which metal highlights survive a moving camera?

The default browser shader broadens highlights as the normal changes across a pixel. On our counter the steel grate turns white. Limiting this widening reduced the error on a still, but a diamond pattern appeared across parallel rods. Another idea is to let a curved rod spread reflection more across its width than along its length. See [Kaplanyan et al.](https://diglib.eg.org/items/8a23c0fd-2da5-4ade-8c69-6426e074da49) and [Tokuyoshi and Kaplanyan](https://www.jcgt.org/published/0010/02/02/). These are motivations for our own approximations. We do not claim to reproduce their implementations.

## Tracks

Use the stage, resting machine, aperture, resolution and 160-sample Cycles seed 113 of the [lighting study](image-plan.md). For each track use 21 frames from `t = −1` to `t = 1` in equal steps, inclusive. Apply the same orbit convention as in that study with horizontal angle `a t`, elevation change `b sin(πt/2)` and focal multiplier `1 + c t`. The roll stays level. Keep the targets fixed. The steps are camera increments, not a simulation of the shutter. Use one browser render per pose without history or accumulation. Save matching 8-bit RGB crops at the following fixed pixels with origin at the top left. The path tracer can restrict sampling to the crop plus 24 pixels of padding for the denoiser, clipped to the image. Repeat track 1 at seed 239 to contextualize the reference noise.

| Track | View | a | b | c | x | y | width | height |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Grate and demitasse | counter | .037 | .013 | .012 | 552 | 384 | 488 | 208 |
| Gauge and knurl | dial | −.054 | .025 | .031 | 240 | 52 | 312 | 532 |
| Portafilter and nozzle | pour | .093 | .017 | −.024 | 296 | 0 | 648 | 224 |
| Spoon and saucer | table | −.063 | −.031 | .022 | 313 | 476 | 656 | 224 |

## Decision

Use all home stills for development, including those at the centers of these paths. Freeze candidate shaders and other lighting settings before scoring the motion tracks. Include the original Three.js geometric roughness rule, the bounded control adding `min(.14, .25 × geometric roughness)` to perceptual roughness, an isotropic covariance filter and a directional proposal. State explicitly which light paths each changes. No exposure changes. No per-family presets. The ten neighboring stills in the lighting study remain separate.

For each track and method compare per-channel mean absolute error of RGB and of the change of the **signed** residual to the aligned path-traced frames. Use frames 2 through 21 for both scores and frame 1 only for the first difference. Weight each track equally when taking medians of paired percentage reductions. Prefer a method only if it lowers median RGB error and median change error vs the original, and no individual change score increases by more than 10%. Among passes select the greatest median change reduction. If none pass keep the original and report what it misses. Save the frame rows and both worst cases. Re-evaluate the final browser choice on fresh stills in the other experiment. Costs are a separate decision on constrained hardware.

This is a targeted comparison on four regions of one asset. Image changes do not isolate the perception of flicker. A rare sparkling pixel, a wrong occlusion and a shifted silhouette can change this score for different reasons.
