# Scale, contact and light

## Start with the viewer and support

- Match camera height, vertical lines, horizon, field of view convention and aspect before judging prop proportions. If a wider lens is paired with a closer camera to maintain framing, the position change alters perspective. Record both. Use the same route to inspect peripheral stretching.
- Turn depth of field off. A wide in-focus environment with only one tiny sharp strip may read as a miniature. Match focus distance, aperture, sensor assumption and gameplay focus needs. Aiming and accessibility outrank a photographic effect.
- Trace the mass through its feet, axle or base to the world. In side view inspect the lowest vertices, ray hit, collision proxy, pivot and any nonuniform scale. A tire needs a contact patch. A light cable can rest at several points. Fix support geometry before adding occlusion.
- Render direct light only, then indirect light only. A gap that follows the key can come from bias. A gap that stays in the silhouette can be geometry. A dark halo that disappears off-screen may be a screen-space occlusion artifact. Put baked visibility only on the indirect component it represents and invalidate when the support moves. Check for doubled texture AO and SSAO.

If contact breaks only at distance, inspect [the actual geometry tiers](geometry.md) before changing the support.

## Measure rigid contact before changing light

1. Set the pose, choose the actual support plane and trace the intended load path. In world metres, use a unit normal **n** pointing up from the plane and its signed distance **d** from the origin along **n**. For each intended support, evaluate the minimum of **n**·**p** − **d** over transformed triangle vertices. A positive gap means hovering. Negative means penetration. For a rigid first touch, translate the **entire prop** by −gap × **n**. Recheck every other part. See the [glTF and JavaScript recipe](evidence.md#rigid-support).
2. A tight box rebuilt from all transformed vertices is exact along its world axes. Reusing a local box on a slope or rotating it with the object can put an empty corner on the floor. Try a fitted radius for a round wheel. For arbitrary rigid shapes, a convex hull retains every directional support **height** because linear projections of points within a hull are weighted averages. Keep a witness on the original triangles when actual contact features matter. Redo the measurement after deformation, independent part motion, skinning or displacement.
3. Try the simplest plausible proxy first. Rotate through aligned, oblique and near-tangent poses. Record failing poses before spending time and storage on a denser cache. Compare displacement to the prop size, then measure the projected error in the player's camera at the relevant depth. Use a test threshold for this view. Check multiple feet individually. A single lowest point can leave a chair tipping. On uneven ground, compare neighboring surface samples, intended contacts, pivot orientation and collision solver output. A tire under load needs a different shape from an unloaded rigid ring.
4. Use a two-by-two control. Hold the light, camera and exposure fixed. Compare touching versus a known gap, with caster contribution enabled and disabled in each pose. If the pose is right but the cue is missing, inspect bias and visibility. Disabling shadow rays may also affect the object's self-shadow. Check indirect and reflection paths separately. Judge the final result with shadows back on at normal size and speed.

[Moving cast shadows](https://kerstenlab.psych.umn.edu/demos/shadows/) can change the apparent trajectory of an object. Work on [shape, shadow and contact in XR](https://arxiv.org/abs/2201.01889) gives a reason to retest across displays. Neither supplies a universal gameplay tolerance.

## Roll a tread without sliding

Paint a spot on a lug. Drive slowly past a straight edge, stop at the change of support, then reverse. Track the lowest point and the **same material spot** in world space. A stationary contact can hand off to a different spot. Sum absolute horizontal travel during each contact as well as signed drift over a full revolution. On [one cart](https://github.com/dlcksghl159/realism-lab/tree/main/studies/rolling/) matching the perimeter eliminated net drift while total sliding grew.

- For a smooth tire of radius `r` use angle `distance / r` with the sign of the local axis. Decide whether visible tread is detail or a load-bearing surface.
- For a rigid polygon on a level floor, roll about one support vertex until the next edge lies flat. The center follows an arc about that fixed vertex. At horizontal offset `x` from the pivot and vertex radius `R` the height is `sqrt(R² − x²)`. Switch pivots at the flat edge. Keep translation, rotation and height on the same clock.
- Build [`rolling(points)`](../scripts/rolling.mjs) once from local `[y, z]` pairs relative to the axle, Y up, axle strictly inside the convex hull. For travel `s` toward −Z read `const {height, rotation} = wheel.at(s)`. Use the **absolute** angle about +X in radians. Reverse by decreasing `s`. Test adjoining wheels with different phases before applying a single axle height to a chassis.

Hard pivot changes can jolt a load. A soft tire, suspension, driven slip, curve or uneven road needs its own model. Check projected movement at the closest shot before adding complexity.

## Check attached detail

If a printed word appears twice under side light, find out whether the second outline is geometry, an actual shadow, a stale texture or a history trail. Move the light in a stationary frame and inspect the depth and object IDs. Keep intentional relief.

- For paint, compare a surface decal or baked mask at the target mip. Check projection spill and clipping on the far side. For thicker inserts, measure the distance to the explicit carrier. A broad bounding box can pass while the back of a letter is in air.
- Use [rear-cap sampling](evidence.md#lettering-in-blender) on flat extrusions. Pick limits in world units from the shot and intended fabrication. Report misses. Keep an independent check that the visible front remains proud after correction.
- Try a rigid axial translation first. A curved carrier can need a wrap. Moving just the corners may bury the center of a long triangle. Split across the carrier's folds, conform the back and preserve thickness, then resample vertices and interior points. Inspect the import after mesh reduction, at grazing light, with real shadow bias. Do not use a global bias change to fix an air gap.

## Choose the shadow repair

| Symptom | Diagnostic | Controlled change and cost |
| --- | --- | --- |
| Detached shadow | Isolate the caster and check front/back faces at a low sun angle | Sweep constant and slope/normal bias separately. Find the smallest setting without unacceptable acne at this resolution. Test near and far cascades. |
| Stair steps or swimming | Freeze the light. Pan by subpixel offsets. Inspect shadow texel density and cascade centers | Tighten light bounds or stabilize cascade projections. Verify transition seams and worst-case draw cost. |
| Contact and distant penumbra equally wide | Place a near and raised blocker under a broad source | For approximately parallel planes a rough width scales as source width times blocker-to-receiver distance divided by light-to-blocker distance. Try a larger emitter at fixed total energy. In real time compare PCSS blocker search with fixed PCF, or a sampled area light and denoising. Reject light leaks and temporal crawling. |
| Black outline with a fill light | Disable AO, contact shadows and baked occlusion separately | Restore just the missing scale of indirect visibility. A screen-space ray loses off-camera information. Check screen borders and thin contacts. |

Filtering increases visibility smoothness. It cannot recreate missing blockers. A contact shadow can bridge a resolution gap only if the relevant information is available to that pass.

### Separate lift from its shadows

Set the prop on the support. Change only the height sent to the cast shadow. Then fade the tight contact rim without lifting the prop. Finally lift the prop to that height. Which step changed the answer? Add an empty-table view, bring the camera down to show the base and repeat with a fingertip covering the press site.

In [two drawings of a spool](https://github.com/dlcksghl159/realism-lab/tree/main/studies/spool/paint/), the seated and raised poses with matching shadow inputs made identical overhead images. Both renderers faded the rim out by 3 mm. Above that height a wider shadow could still move. In the phone-size overhead view a 48 px disk hid the entire measured rim change at the chosen cutoff. Moving the cover or threshold changes what survives.

If a game needs both atmospheric light and a landing aid, test the cast shadow and a marker directly below the foot independently. A cast that follows the sun may point away from the drop target. Confirm where the next input will act. [Watch the point under the finger](selection.md#keep-the-point-that-was-grabbed) when the object turns.

## Interior and exterior

1. Lock exposure, tone mapping and white balance. Check direct and indirect illuminance contributions on a neutral patch before adding fill. Check a dark doorway and a bright patch of sky on the same path.
2. In a leaking room inspect thickness, open seams, normal direction, mesh partitions, light visibility and representation in the actual tracing path. In Unreal inspect Lumen Scene, Surface Cache coverage and distance fields as applicable. Split pathological combined interiors or adjust cards before raising the global quality budget. Switch off screen traces briefly to isolate missing fallback geometry. Return to the production tracing path to judge the result.
3. Move the reflected object just outside the viewport. If it vanishes, treat reflection availability separately from roughness. Compare bounded, parallax-corrected probes for small static rooms, a planar pass for an important plane or traced rays for view-dependent detail. Check stale probes when doors move. Fallback exposure and blur should not jump at screen edges.
4. After material calibration, restore adaptation with metering appropriate to the player. Cross thresholds in both directions. Test bloom and flare with small bright emitters, and verify HUD and silhouettes. Compare in the actual output space. A view transform can compress two very different HDR highlights into the same display value.
5. Use atmospheric depth from participating media or height-dependent extinction. With uniform extinction coefficient σ per metre, transmitted light over distance d scales as exp(−σd). In-scattering adds radiance. Test a dark foreground against two depth bands, then a side-lit path. If the HUD or nearby contact fades equally, inspect compositing order.

## Reuse lighting without duplicating shadows

Start with a known receiver. A white wall near a mullion, a tabletop and the side of a face respond differently to the same change of light. Keep object, camera, geometry and exposure locked for an image-space check.

1. **Split the response.** Inspect key light visibility, low-frequency bounce and glossy response separately. Move a small emitter across a thin blocker. If state A and B produce two distinct shadows during a crossfade, test live direct shadows over interpolated bounce. For baked games consider keeping a static base and an independently evaluated sun. If the source direction is known, include a blend of its neighbors in parameter space as a control.
2. **Measure the right place.** Capture a matte gray sphere for a smooth directional response and a chrome sphere for fine incident structure. Share scale, orientation, pipeline and position across states. For a synthetic test swap the materials in place, then remove both instruments for the receiver. In a game test two nearby rooms separately. A closed door or wall can make a spatial neighbor invalid. A highly reflective sphere can see bright sources the receiver cannot see.
3. **Keep a direction hidden.** Compare nearest state, four-way blend and a direct evaluation. Use [the local selector](evidence.md#light-state-ranking) only for registered probe pairs. Its normalization discards overall brightness. Restore known intensities from the lighting system. Mix scene-linear radiance contributions with common geometry before tone mapping. Decoded probe irradiance and raw coefficients have different units. Follow the engine's interpolation and representation contracts. Avoid mixing final screens from different poses.
4. **Check the failure frame.** Look at a high-contrast edge, a highlight and a second receiver at normal play speed. Shift through a neighbor swap and cross the wall. Compare a hold or hysteresis against abrupt switching. Reject ghost contours, light on a dark-side receiver and stale responses after opening the door. On failure reduce the radius or split visibility cells. Test reconstruction and switching cost in the player build.

### When a small shadow turns

For a desk fan, a dial or a turret that only turns about a fixed pivot, first decide whether the silhouette change is visible at gameplay distance. Lock exposure, isolate one light, turn 90° and blink the captures. Check performance at the shipping camera. A fixed approximation can be enough.

If a flat surface and fixed sources dominate, an alternative to a per-frame depth pass is a **local texture of missing light**.

1. Bake the unoccupied receiver once. Keep fixed parts such as the base in place.
2. For each sampled angle, trace with the rotating part and subtract its visibility from the unoccupied result. Match the rays. Store linear loss per source. Multiplying final color also darkens unrelated light, reflections and emission.
3. Wrap the angle, sample both neighboring tiles, interpolate the losses, then subtract once from the corresponding static terms. Keep tile edges isolated under filtering. Fade to zero where the shadow becomes negligible. Check the last-to-first blend.
4. Compare against unseen directions and pixel phases. Count large errors along moving edges as well as means over *affected* points. Check seams, double shadows, texture compression, minification and the cost of extra reads.

Overlapping loss fields can subtract the same blocked ray twice. Test the joint state or switch methods. Moving sources, curved receivers, changing height or deformation can invalidate a single-angle table. The [watch-bird case](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/turn.md) includes an example where a small average hides a local loss error above 0.4.

### Readable under glass

Keep the backing and instrument in place. Render three controls with exposure locked. Hide just the glass, restore it with shadow visibility bypassed, then restore the normal path. If the first two brighten the face, inspect the light path through the pane. If only removal helps, inspect reflection, absorption, normals, duplicate interfaces and depth sorting. If none helps, check the source and receiver.

For a thin nearly parallel clear cover in Cycles, compare enabling refractive caustics, a simple shadow bypass and a transparent branch **only for shadow rays**. For the latter at each interface try transmission tint times `1 − ((n₁ − n₂)/(n₁ + n₂))²`, a normal-incidence proxy. Count the actual interfaces. Avoid applying two tints to a single-sheet model. Keep the original surface for camera and reflection rays. Test the face and rim separately against two unclamped references with different seeds. Curved lenses, grazing angles, thick glass, total internal reflection and focused caustics can break the approximation. For raster games inspect the engine's translucent shadow and depth passes before porting any idea. [Dial controls and error data](https://github.com/dlcksghl159/realism-lab/tree/main/studies/light).

If a solver switch changes no pixels, verify that its path executed. Check the exact renderer revision, emitter flags, caster and receiver eligibility, surface smoothness flags and node setup. Hold the actual corner normals fixed when testing a smooth flag. Compare energy in scene-linear blocks and successive frames after display mapping. A noisy reference can flip a close ordering. Use independent seeds and report unresolved differences. [A worked example](https://github.com/dlcksghl159/realism-lab/blob/main/studies/light/dial.md).

## When a screen reveals a subject too soon

Lock exposure. Stop the prop. Capture the lit scrim with and without the object behind it **before** the rear cue. Repeat with front light off. Check emission, bounce and the full edge of every source. A correct blend can still show the subject because the front light passes through the cloth and strikes it.

For a parallel beam tilted down, find the smallest depth gap between the lit screen and moving prop. Measure the drop from the top of the illuminated patch to the bottom of the subject in the same units. Bound the beam using the shallowest ray. Positive clearance at that depth rules out direct light in this model. A negative bound on an arbitrary shape calls for tracing actual overlaps.

```js
import { spill } from './scripts/pleat.mjs'
const shot = spill(93, 345, 68, 10) // gap, drop, angle from horizontal, vertical margin
console.log(shot.clearance, shot.angleAtLimit, shot.gapAtLimit)
```

Use the minimum gap over the whole motion. A 10 mm vertical guard can disappear under a much smaller change in depth. Include screen bow, extended lights and any luminous trim. In [Mulberry](https://github.com/dlcksghl159/realism-lab/tree/main/studies/shade/), the first 8,064 samples missed a patch at the bottom rim. Recheck the limiting ray. [Move the beam](../scripts/shade.html#en/scrim), then bow the cloth without touching the lamp. Check the whole turn after a change. If a change of lamp angle costs too much light, try moving the set or using a backing. Check the image from the audience seat.

## Move a reflection through a room

1. Put a chrome sphere and a rough sphere beside the actual prop. Lock exposure, disable screen traces and move the camera sideways without moving the prop. Mark a bright window, an opening and a near blocker. If the reflected room slides across the surface, confirm the capture center, world transforms, rotation convention and influence bounds.
2. Try one local box projection. In box coordinates take shaded position **p**, reflected direction **r** and probe center **c**. From an interior point, for each nonzero component of **r** pick the wall signed in the direction of travel. Divide wall offset from **p** by that component. Take the smallest nonnegative distance **t**. Sample in direction **p** + **t r** − **c**, rotated back into the probe convention. Guard zero length and outside points. Compare on both spheres. A near doorway or reflected moving prop violates the room proxy.
3. Restrict corrections to trustworthy surfaces, fade near openings and check a thin wall from both sides. A nearby bright probe in a closed room can contaminate a blend. Remove the reflected actor from a static capture if the real actor can move. Try a local trace for the moving part with a fallback for off-screen rays. Rotate until the object leaves the viewport and comes back.
4. Test the assembled scene with the local diffuse, local specular and visibility terms toggled individually. Inspect the same shot in motion and after accumulation settles. Record draw time, capture refresh cost, load size and the worst view. [Ray and opening example](https://github.com/dlcksghl159/realism-lab/blob/main/web/bar/mirrors.js) · [Matched study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/play/rendering.md).

## Sources

[Shadow map implementation notes](https://therealmjp.github.io/posts/shadow-maps/), [bias diagrams](https://renderdiagrams.org/2024/12/18/shadowmap-bias/), [PCSS](https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf), [blue-noise sampling for area shadows](https://blog.demofox.org/2020/05/16/using-blue-noise-for-raytraced-soft-shadows/), [Lumen technical details](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-technical-details-in-unreal-engine), [exposure controls](https://dev.epicgames.com/documentation/en-us/unreal-engine/auto-exposure-in-unreal-engine). Check engine and renderer versions before changing switches.
