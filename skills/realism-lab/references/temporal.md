# Motion stability

## Close a loop

When a menu backdrop, tiled current, tree crown or exhaust effect pops at the cut, compare the same time one lap apart. Render `t` and `t + duration` for a few **non-grid times** near both ends and in the middle. Let the second clock run unwrapped. Also compare the step across the join with an ordinary moving step. Copying the first frame over the last adds a hold and can hide the problem in a pair of stills.

1. Freeze the pose and camera. Let materials, simulation state and emission history cross the join one at a time. Run the same frame twice as a noise check. Bring movement back for the final comparison.
2. Write out the final argument of every sine and texture lookup. If a sine consumes 0.39 times a wind angle plus 0.36 times elapsed seconds, its effective rate is `0.39 * windRate + 0.36`. Closing the wind angle alone can leave the second oscillation open. Check all octaves, both texture axes and **gradients** at tile edges.
3. If the speed can change, fit each final phase to whole periods. For a fixed speed change the clip length, tile spacing or method. Never slow gameplay to close a background loop. For a finite emitter, include old particles still alive at the start.
4. Reduce in turns before sending an angle to a lower-precision shader. Pass a wrapped coordinate only to a periodic consumer. Keep an unwrapped playhead for [events](markers.md) and an unwrapped position for motion vectors. Derivatives of a wrapped coordinate can explode at a seam.

```js
import { periodic } from './scripts/periodic.mjs'
// A 24-second menu background. Use from the skill root.
const sway = periodic(.39 * 2.13 + .36, 24, 2 * Math.PI)
const foam = periodic(-.015, 24, 1, { slow: 'swing' })
const sample = seconds => ({
  angle: sway.wrapped(seconds),
  offsetU: foam.wrapped(seconds)
})
const a = sample(1.5), b = sample(25.5)
console.assert(Math.abs(a.angle - b.angle) < 1e-12)
console.assert(Math.abs(a.offsetU - b.offsetU) < 1e-12 && a.offsetU < 0)
```

[Periodic fitting](../scripts/periodic.mjs) rounds half-period ties away from zero. Inspect `count` and `average`. A small drift may round to zero. The optional swing reverses during a cycle and matches the requested speed at the join. Use it for a sideways eddy. A forward conveyor needs a one-way phase. Use `at(t)` for the continuous coordinate or `adjust(t)` for the correction to an existing rate. Test at large project times too.

**Changing speed.** A trail needs its source pose at each birth. Multiplying the age of an old particle by the current playback rate can move it across the map. Store actual birth positions, or keep the previous playhead segments for one maximum lifetime. Start a segment at each speed change, preserve time on pause and decide when a seek or undo should clear history. Compare these positions with the ones logged during a live rate switch. [Eight views and 281 changes](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/cycle.md)

## Let the outline move

On an instrument drawn by hand, name two marks that tell the player what to do. Hold the reading still and change the ink. Follow the pointer **relative to the threshold**, including which side it lands on. The same absolute gap can indicate the opposite action. Test a reading close to the line, another far away and a tie at the smallest delivered scale. Decide how to show the boundary itself.

Now change the reading between two drawings. Shift a brief pulse through each possible starting tick. In [the brass gauges](https://dlcksghl159.github.io/realism-lab/steam/), holding the whole drawing for twelve ticks hid a six-tick pulse at six of twelve starts. Updating pressure each tick and moving the two marks together kept that pulse and the shifting ink. The simulation can still draw a pulse that the display skips. [Trace the drawings](https://github.com/dlcksghl159/realism-lab/tree/main/studies/steam-gauge/), then check the delivered frames on the target screen.

## When a wheel turns backwards

Add one distinctive mark and log its **unwrapped** orientation at each presented frame. Trace the simulation, the last pose uploaded and the frame that reached the player. A video encoder or a frame limiter can introduce a second sampling step.

```js
import { sampledTurn, shutter, compareCoverage } from './scripts/cadence.mjs'
// From the skill root. At 16 turns per second, a double interval at 60 Hz
// advances 0.533 turns. The shorter way around goes in reverse.
const gap = sampledTurn(0, 16 * 2 / 60)
const rim = sampledTurn(0, 16 / 60, 6) // Six identical spokes
const times = shutter(1, 1 / 120, 8) // Trailing exposure ending at 1 s
const pair = compareCoverage([1, .5, 0], [0, .5, 1])
console.assert(gap.state === 'reversed' && rim.state === 'reversed')
console.assert(times.length === 8 && pair.similarity === .2)
```

[Cadence](../scripts/cadence.mjs) works in complete turns. Supply the number of **visually identical** repetitions. A half-feature turn is ambiguous. A full feature repeats. A smaller apparent step can keep the right sign and lose whole turns. Compare `actual` with `apparent` even when `state` is `same`. The model assumes a viewer matches the nearest features. For a wing or foot, measure the projected path and visible area as well. Self-occlusion can remove the mark.

- **Touching the ground.** Keep tire travel and foot planting tied to the simulated distance. Break a repeated pattern with a valve, tread change or patch of wear. Check it survives the actual mip level. Avoid changing wheel speed to repair the image.
- **Moving too fast.** Integrate several poses in linear light, test the moving silhouette against the background and record the extra draws. Preserve collision and camera timing. If a pause or time scale changes inside `shutter`, evaluate every tap from the same recorded clock history. Forbid a trailing sample from crossing a cut into a different shot.
- **Timing a player action.** Slow playback or a longer readable wind-up may help. Check the input window, sound, AI and recovery after changing the clock. Include normal speed, a missed frame and a low-power device. If a player must photograph a wing, offer a second pass or a way to inspect a held pose.
- **Quantifying the difference.** Render depth-tested masks in the same crop, including the material's cutouts. Give `compareCoverage` two arrays of linear coverage and a common full value. It returns integrated area, solid pixel count, their ratio and weighted intersection over union. The default solid threshold is 7/8. This ratio can exceed one near the threshold. A zero denominator gives `null`. Keep a separate count of empty views and test more than one threshold.

[Three views of a wingbeat](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/cadence.md) show why an exposure change can reduce solid area while leaving the shortest signed step unchanged. The phase test measures a sampling risk. A viewer study would be needed to claim what people actually saw.

## Check the first draw after a seek

Jump A → B → A. Capture the first draw of each A, then the next identical draw. A shadow can stay at B for one frame even when the character has reached A. Disable history, directional shadows and contact shading separately. Inspect the skeleton palette and the world transforms seen by the **first** pass that needs them. Updating the pose in the colour pass may be too late. Repeat with a respawn, a camera cut, a pause and a skipped frame. Keep the initial draw in the test even when a warm-up makes the problem disappear.

[Reproduction and images](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/skin-light.md) · [Check animation between keys](skin.md)

## Separate four kinds of motion

Use the same frame IDs or recorded timestamps. Disable dynamic resolution and automatic exposure for diagnosis. Capture one still and four short intervals.

| Camera | Surface | What to isolate |
| --- | --- | --- |
| Stopped | Stopped | Noise convergence, static aliasing, exposure feedback, screen-space grain. |
| Moving | Stopped | Projection jitter, minification, camera velocity, thin geometry, shadow cascades. |
| Stopped | Moving | Skinning, vertex animation, alpha clips, missing previous transforms, simulation cadence. |
| Moving | Moving | Disocclusion, reflection history, reprojection mismatch, camera follow lag. |

Compare native resolution and the production upscaler. Inspect motion vectors, depth and history rejection as well as final color. Repeat with an abrupt stop, camera cut or teleport. Keep the same jitter sequence and matched warm-up. Disabling temporal accumulation changes the sampling pattern. A prettier still does not settle a motion test.

### Thin silhouettes

At each matched camera pose, render coverage for a belt, wire, sign, hair or tree against a transparent background. Keep a detailed reference. Let `e = candidate − reference` in linear coverage, **before** taking absolute values. Check both `sum(abs(e)) / reference_area` and `sum(abs(e_now − e_previous)) / mean_reference_area`. Break the sequence on cuts, different objects or size changes. Report empty masks separately. Verify zero error with identical input and avoid dividing by tiny areas without reporting them.

A static offset can have zero change error. A crisp outline can change in the wrong direction. Check regressions by angle, distance and projected size. Repeat after filtering, a hard cut, wind and real camera motion. Hold the previous-frame deformation constant across candidates. An angular sweep measures pose changes only. Check flicker in real time. In the [conifer study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/docks/canopy.md), the hard cut reversed a result that survived smooth filtering.

### Shrinking cutouts

A thin fence can vanish when the mip chain averages its strands with the gaps. Start by deciding what has to survive. For a hedge it may be broad mass. For a sight or a lane marker it may be a specific hole or stroke. Keep gameplay masks independent where players depend on the distinction.

1. Check texture import, linear mask sampling, sampler wrap, clip reference and the inequality in every pass. Use the same geometry, animation and cutout convention for directional shadows and IDs. An MSAA coverage resolve and a single depth sample differ at edges. Document the rule for targets behind foliage.
2. Separate opacity from edge colour. For a reduction in linear light, average colour multiplied by alpha, then divide by the mean alpha where it is positive. Fill the colour of transparent neighbours from valid borders. Handle atlas gutters before downsampling.
3. Compare an ordinary box chain against [cutout.mjs](../scripts/cutout.mjs). Start with a single raw 8-bit channel. The module estimates the visible area of a bilinearly filtered mask and adjusts a monotonic two-segment curve at each level. It assumes a clamped texture, area-weighted reduction and one fixed threshold. Use as an import step for small, independent masks. A large texture can make repeated subpixel sampling expensive.

```js
import { coverage, cutoutMips } from './scripts/cutout.mjs'

const w = 33, h = 19
const mask = Uint8Array.from({ length: w * h }, (_, i) =>
  i % w % 7 < 2 || Math.floor(i / w) % 6 < 1 ? 255 : 0)
const levels = cutoutMips(mask, w, h, { cut: 128, sub: 4 })
const target = levels[0].area
for (const { width, height, data, area, unadjusted } of levels) {
  console.assert(Math.abs(area - target) <= Math.abs(unadjusted - target))
  console.log(width, height, coverage(data, width, height, { cut: 128, sub: 11 }))
}
```

Use `data` as the corrected bytes, `raw` for the ordinary reduction. Match the shader test `mask >= 128.0 / 255.0`. Upload all levels and disable auto-generation. Evaluate a different sample grid, fractional mip levels, oblique views and compressed assets. One texel can only pass or fail. A matched area can preserve the wrong pixels. In the [railway test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/foliage.md), the area calibration helped a distant grate stay visible but increased its motion error. If you have MSAA, test alpha-to-coverage with linear opacity. Compare an authored low-detail proxy too. Record the cost, sort order, edge stability and colour changes.

For an unlit diagnostic, view the mask in white. For a lit one, restore the material and vary the normal field. On dense cards, try lighting by the surface of each surrounding cluster. Also try one direction field over the full crown. Keep the stem fixed in the vertex shader and copy any deformation into depth, motion and ID passes. Check the silhouette from the side. A front-facing card normal can reverse as it crosses the view direction. Confirm the exported normals survive import, nonuniform instance scale and double-sided shading.

### Glittering glints

1. Hold the light and move slowly. Disable the normal map, then restore it and disable roughness detail. Inspect untextured geometric normals separately. A uniform roughness increase may hide a tangent problem.
2. For minified normal detail, compare the average of finely shaded samples against shading a single filtered normal. Normalizing a short mean vector discards dispersion information. Preserve its length **before** renormalization, store a roughness adjustment per mip, or investigate a distribution or moment representation. Two-channel reconstructed normals may have already lost the original length.
3. For geometric curvature, investigate slope-space filtering from coarse normal derivatives. Test tangent seams, grazing angles and extreme derivatives at neighboring triangles. A geometric limiter need not address variance inside a normal texture.
4. Compare bright and dark patches, both tangent axes, a slow orbit and a distant view. Track linear radiance error against a supersampled reference **and** streak width and temporal instability in displayed frames. Record a material that lost a crisp highlight. See [the failed transfer](findings.md) before using a global constant.

#### A small reflection blinks at play size

Freeze animation, exposure, focus, the shadow map and any stochastic patterns. Leave the camera in place. Apply a projection offset of `(i / 8, j / 8)` **pixels** for every integer pair from 0 through 7. Use a fixed crop with a guard around the moving highlight. In a perspective camera this is a shift of the film window. Reframing toward another point can change the reflection itself. With a temporal renderer, compare a fresh frame and a settled history separately.

1. Save the isolated object, the scene with occluders, and the object with just the highlight removed. Selection can return an eye behind glass or a bumper under smoke. The bright contribution must come from the surface you are testing.
2. Use linear values where possible. For each phase, subtract the control per pixel, then sum within the crop. Compare minimum, maximum, standard deviation and the number of missing spots. Also compare the brightest pixel and the sum of absolute pixel differences against a much larger render reduced with an area filter. A stable sum can hide a smear.
3. Start with the engine's coverage AA. Test its material filtering with that same AA state. If a tiny authored sun reflection still jumps between samples, estimate how the reflection vector changes across a pixel. Obtain derivatives in uniform control flow, before discards. For a diagnostic, try a 3 × 3 grid of midpoint offsets in the pixel. Normalize each adjusted direction, evaluate only the sharp lobe, and average energy. Check a silhouette, a grazing view and a glossy surface with changing roughness. Profile at the maximum screen area occupied by that material.

The [kingfisher example](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/portrait.md) includes a failed measurement through reeds, two poses, both eyes and the difference between a surface highlight and coverage. Its custom filter handles one authored light in a tiny area. For a general BRDF, investigate the engine's distribution filtering and normal variance first.

### Edges that brighten or disappear

Test the line players rely on, such as a racing line or a blade, separately from the whole actor. Try the same pose at eight offsets spaced 0.25 px apart and repeat in another direction. If available, draw a reference at four times the width and height, average in linear light and apply the same exposure and display transform. Check a higher rate on a few frames. Grid alignment, mip choice and derivative changes make the reference approximate.

Use [sequence.mjs](../scripts/sequence.mjs) for already aligned RGBA8 frames in memory. Pass the reference first. Composite onto the same background. Use a fixed region that encloses the motion. Start a new comparison at each cut. For example, a static 10-level error and an alternating one have identical average magnitudes.

```js
import { sequence } from './scripts/sequence.mjs'
const frame = v => Uint8Array.from({length: 4*2*2},(_,i)=>i%4===3 ? 255 : v)
const still = sequence(2,2), moving = sequence(2,2)
for (const trial of [90,110,90]) {
  still.push(frame(100),frame(90))
  moving.push(frame(100),frame(trial))
}
console.assert(Math.abs(still.result().absolute - moving.result().absolute) < 1e-6)
console.assert(still.result().change === 0)
console.assert(Math.abs(moving.result().change - 20) < 1e-6)
```

- `absolute` and `bias` measure magnitude and signed error in display luma levels. `change` measures the frame-to-frame absolute difference of signed errors in screen space. It includes changes from motion, shading and sampling. It gives no motion-compensated or perceptual score. A single frame returns null for change.
- `contrast` divides total local variation by the reference's variation. One can mean equally strong edges in the wrong place. Check `gradient` too. It averages the absolute difference of signed forward differences to the right and next row. The mask selects **origins** of those pairs, so an edge can cross the boundary. A flat reference returns null for contrast.
- If geometry vanishes at some offsets, try coverage samples first. A post-process cannot recover unsampled shapes. If several surfaces share a pixel, check [bright highlights before resolve](https://gpuopen.com/learn/optimized-reversible-tonemapper-for-resolve/). Compare [a centre and four neighbours](../scripts/edge_filter.glsl) before glare and tone mapping. Supply nonnegative linear RGB and tune the brightness scale to the exposure. Keep UI and outlines separate. Check apparent sharpness, stop motion and GPU time on the target device. The function uses a biased blend and can reduce contrast on a bright background.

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

### Does removing a pass actually help?

Identify the clock and boundaries before timing. A GPU elapsed query around a whole callback can include waits for later commands. A query from first draw to last leaves out clears, resolves, copies and compute work outside its boundaries. Report both when this distinction can change the decision. Record one CPU interval as a separate clock. Never subtract the two to infer idle time. In WebGL 2, poll [elapsed queries](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/) later, invalidate disjoint intervals and check draw counts on a static hold. Check actual drawing-buffer pixels, especially on a phone.

Pair the same view, inputs, render scale, device and session. Interleave versions, settle each change and add two identical configurations as a control. Count positive differences, ties and regressions separately. Compare the distribution of within-view differences with a meaningful threshold. A difference of two pooled medians can tell a different story. Use the same order on a new run. Then repeat in motion and check that the cheaper mode preserves critical information.

In the [lake study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/docks/budget.md), a 1080p mirror changed from −0.037 ms for whole callbacks to +0.069 ms for draw intervals on one GPU. The fallback lost the reflected boat. Neither interval justified a default change under the local 0.5 ms rule.

## When the surface pattern moves

First verify that the frames really change. Freeze the camera and time. Render texture A, an unmistakably different B, then A again without restarting. Compare differences **inside the receiver**, with an unchanged patch as a noise control. If B looks like A, check the updated resource ID, dependency invalidation, material binding and renderer cache. In a Cycles session with generated pixels try tagging the image and rebuilding render data, then repeat the same sequence. Record any speed penalty. File hashes alone can differ with identical content because encoding and sampling can vary.

First isolate transport. With pressure updates, dissipation, sources, lighting and temporal filtering disabled, move a smooth patch, a thin stripe and small dots in a prescribed reversible swirl. Keep cell size and the frame interval explicit. Compare with a known inverse map at several checkpoints and after return. Measure edge loss, range excursions and total change against the sampled truth. Double the step count at the same physical duration. More resampling can blur a slowly moving field.

For a scalar `q`, let `A` move forward by sampling the departure point, and `B` perform the reverse step. Start with bilinear `p = A(q)`. Compare both corrections using `e = 0.5 × (q − B(p))`.

- **Modified MacCormack** adds `e` to `p`. Two transport passes suffice when the correction shares the reverse pass.
- **BFECC** applies `A(q + e)`. A third transport pass places the correction in the advected field.
- Bound the final value to the minimum and maximum of the original donors for that destination. Use distinct read and write targets. Test an unbounded version to expose overshoot. At solids, inflow and newly exposed regions validate donors and consider a first-order fallback. A local clamp alone does not conserve mass.

Use consistent forward and reverse trajectories. For a varying field invert the time order as well as velocity. Keep irreversible source and diffusion terms out of this error estimate. A moving normal map, a volume density and the velocity solve require separate tests. Budget all passes on target hardware. In [our two small tests](https://github.com/dlcksghl159/realism-lab/tree/main/studies/light), three-pass transport helped many fields but hurt small beads in a returning twist. See [Selle et al.](https://www.andyselle.com/papers/7/maccormack.pdf).

For a sampled, spatially varying displacement `d` define the departure map `B(x) = x − d(x)`. Negating the displacement rarely gives its exact inverse. Start from `q = x + d(x)` and try two iterations of `q = x + d(q)` with bilinear sampling in the reverse pass. Log the residual `B(q) − x`. This iteration can diverge or pick the wrong branch with large gradients or folds. Test a smaller step, inspect the source region and judge both whole-field and impact-region errors. Use the [WebGL example](evidence.md#scalar-transport-in-webgl-2) if its periodic boundary fits.

For a poured stream, try `v = sqrt(v₀² + 2gh)` and `r = sqrt(Q / (πv))` for height dropped `h` and volumetric flow `Q` at the emission time. Integrate arriving volume against the receiver's cross-section to raise the level. Align the impact depression and ripple origin with the falling centerline. Breakup, drag, foaming, wetting and splash require additional models. A jittering cylinder with a stationary receiver is easy to spot in a close shot.

## Engine probes

- **Unreal** — inspect the TSR visualizers, previous-frame deformation inputs and motion vector pass. Validate behavior against the installed engine. [Temporal Super Resolution](https://dev.epicgames.com/documentation/en-us/unreal-engine/temporal-super-resolution-in-unreal-engine).
- **Unity** — verify render pipeline, package version, per-object motion-vector pass and custom vertex displacement. [URP graph inputs, Japanese](https://docs.unity3d.com/jp/current/Manual/urp/prebuilt-shader-graphs-urp-lit.html).
- **Godot** — distinguish specular aliasing from coverage AA, check renderer support, and use a slow physics tick temporarily to expose stepped motion. [3D AA](https://docs.godotengine.org/en/4.5/tutorials/3d/3d_antialiasing.html) and [interpolation](https://docs.godotengine.org/en/stable/tutorials/physics/interpolation/physics_interpolation_quick_start_guide.html).
- **Custom/WebGL** — inspect actual mip chains and normal precision in a capture. Separate CPU command submission from asynchronous GPU queries. Rendering to an offscreen target may change AA and precision.

[Toksvig](https://developer.download.nvidia.com/whitepapers/2006/Mipmapping_Normal_Maps.pdf), [LEAN](https://userpages.cs.umbc.edu/olano/papers/lean/), [geometric specular AA](https://jcgt.org/published/0010/02/02/), [production comparison](https://blog.selfshadow.com/2011/07/22/specular-showdown/) and [a Three.js failure report](https://discourse.threejs.org/t/specular-aliasing-with-high-frequency-normal-map-details/73234) address different assumptions.
## When a still frame changes by itself

Draw the same frame twice before measuring any treatment. Freeze time, wind, exposure, jitter, dither and temporal history. Remove objects by group and check the first pass where bytes vary. If the **unchanged** frames differ more than the experiment, do not use the experiment to choose a winner.

With cutouts, check [GLSL ES derivative rules](https://registry.khronos.org/OpenGL/specs/es/3.2/GLSL_ES_Specification_3.20.html). Implicit texture filtering can need neighbouring lanes. An early discard, return or per-fragment branch can make later gradients undefined. Evaluate texture gradients, normal variance and coverage width in uniform flow before dropping a fragment. Alternatively compute explicit gradients early and supply them at the lookup, with the right coordinate transform. Avoid higher derivatives such as the width of a face normal made from screen-space derivatives. A fast GPU that appears stable can conceal this error.

The [two-backend river comparison](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/reflection.md#check-the-comparison-against-itself) caught an issue in the vegetation while testing water.
