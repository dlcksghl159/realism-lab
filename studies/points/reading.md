# Where to look for a missing change

[Experiment](README.md) · [Design before measurement](plan.md) · [Calculation](protocol.md)

## Check the words that led here

The [horizon matrix](../horizon/matrix.md) found five matches for point and volumetric scenes in the project's thousand English exercises. Following [the rule](../horizon/signals.tsv) into the [notebook](../../docs/notebook.json) gave smoke (n18), voxel streaming (n29), fog (q291), a caster's shadow field (p531) and a cloudy drink (p780). The rule conflates several representations. A second pass for scans, splats, surfels and levels of detail turned up useful neighbors including capture gaps (n88), a tree substitution (n137) and the projected size of a tree during a zoom and a walk (q295).

Those already suggest moving the camera past a simplified object. [Scene construction](../../skills/realism-lab/references/build.md) also covers the projected footprint of a landmark and [visible selection](../../skills/realism-lab/references/visible.md) explains how to keep an object's ID. An ID buffer could be exactly right while two commands produce the same visible change. That is the extra question here. The [moving gate study](../horizon/edges/) showed that two scenes can collapse into one picture through filtering. This time we can also measure a distinct response routed to the **wrong** object.

We followed the point signal to the [I3D 2026 program](https://i3dsymposium.org/2026/papers.html). In the GRay abstract, Poirier-Ginter and colleagues report that initializing many small primitives affected rasterization and ray tracing differently in their tests. In the same program, Lanvin and colleagues describe editing planar albedo in an intrinsic decomposition. Both are reasons to inspect which representation actually carries a feature. Neither abstract answers a game-state question. We put the renderer speed comparison aside.

## Choose independent controls

We looked for papers on merging, zoom and rendering cost, implementation details that could invalidate a proposed test, and an independent field where a small change has to be traced to its source. These are targeted readings. We did not sample the literature at random or run any third-party code.

- **Build the parent.** [Kerbl and colleagues, 2024, §§4.1–4.2](https://repo-sam.inria.fr/fungraph/hierarchical-3d-gaussians/hierarchical-3d-gaussians_low.pdf#page=4) describe combining child means and covariances, relating weights to opacity and footprint, and selecting a cut with projected bounds. They also address parameter interpolation and overlapping opacity. We use the equal-weight, two-point case with separate, front-facing emitters. We can account for all the light and deliberately exchange which emitter supplies it. Our extra image blend is simpler than their transition method.
- **Control the pixel filter.** In [Yu and colleagues' Mip-Splatting supplement, §§1.2 and 2](https://openaccess.thecvf.com/content/CVPR2024/supplemental/Yu_Mip-Splatting_Alias-free_3D_CVPR_2024_supplemental.pdf#page=1), a zoom-out ablation separates dilation from filtering. Their discussion of pixel integration led us to integrate over the unit square, using the same filter at every level. Even that integration can flatten the difference between two unresolved sources.
- **Count more than primitives.** [Wang and colleagues, FilterGS, CVPR 2026, §3.3 and evaluation](https://openaccess.thecvf.com/content/CVPR2026/papers/Wang_FilterGS_Traversal-Free_Parallel_Filtering_and_Adaptive_Shrinking_for_Large-Scale_LoD_CVPR_2026_paper.pdf) assess Gaussian–tile contributions using opacity and transmittance. They report image metrics and timing. We separately count the pixels in each point's bounding rectangle before the foreground test. This count cannot reproduce tile scheduling or their GPU workload. It catches a simpler trap. One elongated parent can cover more pixels than both children together.

## Check what an engine might change

[PlayCanvas's creation guide](https://developer.playcanvas.com/user-manual/splat-transform/streamed-sog/) describes preparing separate detail levels or deriving them by uniform or local-error-based reduction. The [CLI reference](https://developer.playcanvas.com/user-manual/splat-transform/cli-reference/) describes merge-based decimation and the possibility of opacity above one. These are asset preparation choices.

[PlayCanvas's runtime guide](https://developer.playcanvas.com/user-manual/gaussian-splatting/building/lod-streaming/) distinguishes a global target from a limit on the detail requested by distance. The [Engine 2.23 change note](https://blog.playcanvas.com/new-in-playcanvas-editor-gravity-scale-inspector-and-splat-budget/) records a revision to the controls. In a project, pin the version and capture both the level actually loaded and the one requested. Then bring a second expensive region into the frame without moving the lamp. The rack assumes all levels are available immediately.

A second design appears in [Epic's Unreal Engine 5.9 technical reference](https://dev.epicgames.com/documentation/unreal-engine/gaussian-splats-technical-reference-in-unreal-engine). The plugin is marked experimental. Its build section describes pairwise merging and a per-platform setting that can remove fine levels during cooking. Its rendering section describes cluster error projected to the screen, tests against opaque scene depth and compositing before several post effects. Compare the editor and the installed build. A late overlay can bypass a foreground test. An unavailable level cannot be restored by changing only the camera.

These documents describe different implementation choices. Our rack has no importer, streaming, spherical harmonics, learned appearance, translucent sorting or platform cooking. A result here predicts no engine's frame time or default image.

## Ask which source changed

In [Bryson and colleagues' Kepler analysis, §§3.1–3.3 and Fig. 12](https://iopscience.iop.org/article/10.1086/671767/pdf#page=11), a dip in collected light can come from a different star in a crowded aperture. Subtracting images from inside and outside the transit helps locate the source. The authors discuss noise, neighboring stars and biases when fitting the source position. The [NASA Exoplanet Archive's description of pixel analysis](https://exoplanetarchive.ipac.caltech.edu/docs/API_tce_columns.html) also distinguishes a change in the center of light from fitting a response to a difference image.

A renderer gives the developer a useful advantage. Reset the same instant, switch one socket, then switch the other. Use both difference images. A fitted response split equally between the sockets can reveal a lost distinction even if the total light is correct. Deliberately reverse the inputs to make sure the test detects a sign error. Let an unrelated highlight change in both renders to see what the two-template fit misses. [Try the three-sample example](protocol.md#try-the-probe-on-your-own-capture).

The analogy stops at locating a change. We know the two modeled positions, can suppress unrelated variations and can replay an identical camera. We import no astronomical decision threshold, human detection model or evidence about the visibility of a particular game prop.
