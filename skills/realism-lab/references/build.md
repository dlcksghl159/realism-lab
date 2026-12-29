# Build a believable slice

Start from a shot the player can actually reach. List three cues visible at that distance, including one that changes as the player moves. Choose a physical or photographic reference per cue. A beautiful source photo may have unknown lens, light and grading. Match proportions and behavior first.

## Test the first appearance

Trigger the first visible effect and its first UI response from a clean launch. Keep the longest interval crossing each event as well as a whole-run percentile. In the [tea room comparison](https://github.com/dlcksghl159/realism-lab/blob/main/studies/tea/stalls.md), every treatment had a median p95 callback gap of 8.1 ms. A single 200 ms interruption near the reply could still hide in that summary. Check the same moment without the 3D layer. Isolate a costly UI repaint and the first material compilation separately. Repeat them together, count startup time and test the weakest supported device before keeping either fix.

## Block, inspect, refine

1. Put a known measurement, gravity direction, player eye, collision hull and destination in the blockout. Check the export/import unit conversion with a ruler in the engine. Record vertical or horizontal FOV, aspect, expected speed and any head motion.
2. Walk the route both ways. Include a close pass, a pause, a quick 90° turn and a reverse. Record the approximate time to an interaction, the shortest camera distance, and a distant silhouette. Keep props from blocking a cue that guides play.
3. Use neutral surfaces, one broad light and a dark flag or nearby wall. Check whether silhouettes, overlaps, support, shadows and negative space explain the layout with color removed. Move one light before adding many.
4. Spend real geometry where depth, occlusion or silhouette changes. In the center of a front-facing planar feature of world size `w` at camera depth `z`, approximate its pixel width by `w H / (2 z tan(verticalFOV / 2))` for viewport height `H`. Use radians. At 1080 px, 60° vertical and 2 m, 2 mm projects to about 0.94 px. This estimates sampling risk. It cannot predict the visibility of a moving glint. Inspect oblique views and neighboring levels of detail.
5. Validate one material under both a narrow moving source and a diffuse sky. Restore the intended lighting, sensor response and atmosphere in stages. Introduce detail in scales that survive motion. Keep a plain, even region so viewers can read contrast.
6. Add cause and time. Choose where hands touch, where water goes, which debris is trapped, how long a print lasts, which joints take load. Make one interaction survive a cancel, a reversal and a camera cut.
7. Repeat the path after streaming and on a cold visit. Save the smallest reproducible case for regressions.

## Select the representation

| Need | Useful approach | Failure probe |
| --- | --- | --- |
| Editable, relightable hero | Clean silhouette, measured bevels, matched tangent bake, separate roughness | Rotate a strip highlight through UV seams and LOD boundaries. |
| Scanned stone, trunk, weathered wall | Overlapping images, fixed exposure, independent scale, reconstruction, retopology, projection and de-lighting | Relight from the opposite direction. Look for a second shadow or a stationary highlight. |
| Repeating structure | Meter-scaled modules, shared trim with real corner transitions, seeded variation by history | View two adjacent repeats from the route. Inspect corner seams and identical stains. |
| Materials from one photo | Estimate maps as candidates, separate broad lighting from pigment, estimate height sign from a second view | Check dark paint against true cavities, backlight and a raking light. |
| Fixed-view captured background | A baked plate, distant proxy or view-conditioned representation may fit | Move laterally past an occluder. Verify depth, relighting, view coverage, memory, collision and rights separately. |
| Moving or destructible prop | Author explicit parts, constraints, mass distribution, collision proxy and detached interiors | Disable the visual mesh and inspect contacts, pivots and leftovers after destruction. |

## Capture to runtime

- Get permission for the surface and location. Avoid people, sensitive details and reflective bystanders. Keep private originals outside public deliverables. Track author, URL, original terms, modifications, redistribution and generated media separately.
- Use stable diffuse lighting, overlap across angles, and strong texture. Take a scale measurement independent of the reconstruction. Put a second known length aside to check the result. Do not interpret small reprojection error as correct physical scale.
- A cross-polarized pair can help separate surface reflections with controlled lights. Keep viewpoint, exposure, white balance and geometry fixed. Calibrate for polarizer transmission. Metals, interreflections and subsurface transport can confound the split. A single pair cannot uniquely recover a BRDF.
- Inspect mesh holes, thin edges, intersections and underside. Preserve real silhouettes, remove stray geometry, and use an explicit cage for high-to-low transfers. Test mirrored charts and sufficient UV padding at the smallest expected mip. Check normal handedness once.
- Use a separate simple collision representation. Walk slopes, steps and door gaps. Check pivot and contact origins after export, scale changes and negative transforms.
- Budget memory from actual GPU formats, mip chains, streaming residency and duplicate views. An uncompressed square RGBA8 image at 4096² takes 64 MiB before mips and about 85.3 MiB with a full chain. Network JPEG size does not measure that cost.

## Evidence to consult

- [Cygames CEDEC production account, Japanese](https://tech.cygames.co.jp/archives/3362/) for mixing authored capture and procedural work.
- [Alignment](https://rshelp.capturingreality.com/en-US/appbasics/alignsettings.htm) and [independent scale](https://rshelp.capturingreality.com/en-US/tutorials/scaling.htm) for a photogrammetry pipeline.
- [Adobe mesh baking parameters](https://experienceleague.adobe.com/en/docs/substance-3d-painter/using/baking/mesh-map-settings) and [de-lighting](https://experienceleague.adobe.com/en/docs/substance-3d-sampler/using/filters/tools/delight-ai-powered) for tool-specific controls.
- [3D Gaussian Splatting](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/) for view synthesis. Check the implementation and dataset licenses independently.
