# Motion stability

## Separate four kinds of motion

Use the same frame IDs or recorded timestamps. Disable dynamic resolution and automatic exposure for diagnosis. Capture one still and four short intervals.

| Camera | Surface | What to isolate |
| --- | --- | --- |
| Stopped | Stopped | Noise convergence, static aliasing, exposure feedback, screen-space grain. |
| Moving | Stopped | Projection jitter, minification, camera velocity, thin geometry, shadow cascades. |
| Stopped | Moving | Skinning, vertex animation, alpha clips, missing previous transforms, simulation cadence. |
| Moving | Moving | Disocclusion, reflection history, reprojection mismatch, camera follow lag. |

Compare native resolution and the production upscaler. Inspect motion vectors, depth and history rejection as well as final color. Repeat with an abrupt stop, camera cut or teleport. Keep the same jitter sequence and matched warm-up. Disabling temporal accumulation changes the sampling pattern. A prettier still does not settle a motion test.

### Glittering glints

1. Hold the light and move slowly. Disable the normal map, then restore it and disable roughness detail. Inspect untextured geometric normals separately. A uniform roughness increase may hide a tangent problem.
2. For minified normal detail, compare the average of finely shaded samples against shading a single filtered normal. Normalizing a short mean vector discards dispersion information. Preserve its length **before** renormalization, store a roughness adjustment per mip, or investigate a distribution or moment representation. Two-channel reconstructed normals may have already lost the original length.
3. For geometric curvature, investigate slope-space filtering from coarse normal derivatives. Test tangent seams, grazing angles and extreme derivatives at neighboring triangles. A geometric limiter need not address variance inside a normal texture.
4. Compare bright and dark patches, both tangent axes, a slow orbit and a distant view. Track linear radiance error against a supersampled reference **and** streak width and temporal instability in displayed frames. Record a material that lost a crisp highlight. See [the failed transfer](findings.md) before using a global constant.

### A ghost behind the subject

- Overlay vectors on a single moving contour. Check direction, units, camera motion and projection jitter in the engine's convention. For deformation, save the previous animation state, bone transforms, object transforms, wind time and instance IDs. Matching velocity on rigid objects does not validate wind or skinned motion.
- Reproject a fixed point by hand. Inspect disocclusion depth and image history after a cut. A reflection or translucent highlight can move differently from the underlying mesh. Test a reactive mask, separate pass or local history rejection with static detail as the negative control.
- Fix missing input before increasing sharpening or lowering all history weight. Check for exposed flicker after rejection. Verify transparency order and depth contributions against fog, particles and thin hair. Recheck edge halos under the target output transform.

### Test one history change

1. Capture a repeatable motion path and a higher-quality matched sequence with identical time, shutter, exposure and display transform. Warm both paths. Also save a current-frame-only result. If a higher-quality reference cannot be aligned, describe observed trails and use an A/B review. An arbitrary baseline measures distance to the baseline.
2. Check the history coordinate for a single moving point. For current-to-previous convention compute previous view-projection of the same point minus its current projection, after the perspective divide and raster conversion. Include the previous object transform. Isolate jitter from actual displacement. Confirm the engine's Y axis, units and signs with a known one-pixel translation. Save the prior pose for animated vertices. Verify visibility at the boundary and reset history on a cut.
3. Change the motion input alone, then the depth rejection alone, then the color clamp alone. Recheck all three together. In a stationary shot with jitter, depth discontinuities can cause rejection even when nothing moves. Inspect silhouettes that only partly cover a pixel. Compare accumulation with and without checks there. Do not disable the checks globally on this evidence.
4. Use [aligned sequence scores](evidence.md#aligned-sequences) for the whole frame, a moving edge and a neighboring thin feature. Build masks from the reference or an independent pass. Inspect the worst interval at normal speed. A color improvement with higher change error can leave more sparkle. Save both measures, including regressions.
5. If static edges keep losing valid history, try reducing history weight in fast regions while relaxing rejection at low motion. Start with separate ablations. Compare against the current sample as well as the shipping filter. Check camera cuts, moving shadows on static ground, transparent layers, rapidly changing illumination, varying frame rate and a second view. Low geometry velocity alone cannot establish that a color is current. See the [fan counterexample](findings.md#motion-through-a-wire-guard).

### Periodic judder

Compare the simulated root positions, rendered transforms and present intervals. For fixed simulation step h and remaining accumulator a in [0,h), a common smooth reconstruction is `lerp(previous, current, a/h)`. It presents motion roughly one tick behind continuously evaluated motion. Compare velocity error and position relative to **current** time. Extrapolation can overshoot collisions. Clear stale history at teleports. Test camera-relative motion and avoid applying a second filter to an already interpolated parent.

## Engine probes

- **Unreal** — inspect the TSR visualizers, previous-frame deformation inputs and motion vector pass. Validate behavior against the installed engine. [Temporal Super Resolution](https://dev.epicgames.com/documentation/en-us/unreal-engine/temporal-super-resolution-in-unreal-engine).
- **Unity** — verify render pipeline, package version, per-object motion-vector pass and custom vertex displacement. [URP graph inputs, Japanese](https://docs.unity3d.com/jp/current/Manual/urp/prebuilt-shader-graphs-urp-lit.html).
- **Godot** — distinguish specular aliasing from coverage AA, check renderer support, and use a slow physics tick temporarily to expose stepped motion. [3D AA](https://docs.godotengine.org/en/4.5/tutorials/3d/3d_antialiasing.html) and [interpolation](https://docs.godotengine.org/en/stable/tutorials/physics/interpolation/physics_interpolation_quick_start_guide.html).
- **Custom/WebGL** — inspect actual mip chains and normal precision in a capture. Separate CPU command submission from asynchronous GPU queries. Rendering to an offscreen target may change AA and precision.

[Toksvig](https://developer.download.nvidia.com/whitepapers/2006/Mipmapping_Normal_Maps.pdf), [LEAN](https://userpages.cs.umbc.edu/olano/papers/lean/), [geometric specular AA](https://jcgt.org/published/0010/02/02/), [production comparison](https://blog.selfshadow.com/2011/07/22/specular-showdown/) and [a Three.js failure report](https://discourse.threejs.org/t/specular-aliasing-with-high-frequency-normal-map-details/73234) address different assumptions.
