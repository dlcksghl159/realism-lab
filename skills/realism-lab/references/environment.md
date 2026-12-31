# Water, landscapes and weather

## A rain-soaked street

Take a curb-height shot with an identifiable reflected edge. Lock camera, sky rotation, lamps and exposure. Pick one puddle with a visible dry margin. Record reflection shape and whether raised stones retain relief.

| Pass | Intervention | What would falsify it |
| --- | --- | --- |
| Dry | Establish scale, real height or a height proxy, drainage and base roughness | Gaps emit light, stones float or the height map is inverted. |
| Damp | Change substrate color in linear space where absorption is plausible. Evaluate roughness separately. | Painted metal goes black or every surface turns into a mirror. Wetness response varies by material. |
| Pools | Compare a film mask with an actual plane intersecting measured or authored local height. Reuse the damp substrate unchanged. | The reflected edge stays equally sharp on vertical stones and dry ridges. Check whether disconnected depressions really share a level. |
| Disturbance | Add a second, small-scale slope signal only to exposed water. Trigger plausible impacts with amplitude falloff. | Rings cross curbs or shimmer when the surface is still. Reduce detail below the pixel footprint. |
| Reflection path | Pan a bright reflected source off-screen, then occlude it. Inspect screen traces, fallback and history. | A reflection freezes, vanishes, changes brightness abruptly or survives an occluder. |

For a local approximation, build a consistent height h in metres and use a water level L in the same frame. A trial coverage is `1 − smoothstep(L − e, L + e, h)`. Use e from the local footprint and soften a subpixel edge. Reject steep slopes and areas disconnected from rain or flow. Keep a separate moisture state with slower decay. A world-height mask alone floods sealed rooms, stairs and all lower terrain.

At a smooth air–water interface, an index near 1.33 gives about 2% normal-incidence reflectance from `((n−1)/(n+1))²`. It increases at grazing angles. Use the engine's Fresnel convention. A thin interface over paving omits volume depth, flow and often absorption. A rain particle effect does not establish surface wetness. When rendering is constrained, prioritize one plausible reflected line and a dry interruption over sparkles everywhere.

Read [wet material heuristics](https://www.shaderic.com/projects/realistic_material_wetness/), [a rain implementation](https://www.cyanilux.com/tutorials/rain-effects-breakdown/), [reflection methods, Chinese](https://www.cnblogs.com/jeason1997/p/18237567) and [wave reflection filtering](https://link.springer.com/article/10.1007/s41095-021-0204-1). A heuristic that maps roughness to porosity needs an artist override.

### A splash under a roof

Check a moving platform under vertical rain. At the same instant after braking, compare with a platform that was parked there all along. A drop needs time to fall from the roof to the deck. Test the roof at the **earlier crossing**, including its pose at that time. Repeat with two drop speeds. A new splash under cover can still be right.

Track a few world-space hits through a fixed and a riding camera. Count how many changed location or disappeared. Equal totals hid a loss of five sixths of the protected area in the [ferry test](https://github.com/dlcksghl159/realism-lab/tree/main/studies/weather/). A distant effect can approximate average coverage. If a visible streak causes a foot splash, keep them on the same path.

## A lake or a planar mirror

For an implementation with a cropped capture and an oblique clip plane, see [flat reflections](mirror.md).

1. Put a two-color post across the waterline. Freeze the eye. Flatten the waves, set the reflection weight to one and use an unlit pass with nearest sampling. Classify hardware **in the reflection only** by the sign of its distance to the plane. Use a third value for everything else. Verify a disabled mirror gives none of the two classes.
2. First match the mirror grid to the output. A reflected ray can hit submerged geometry before reaching the plane. Clip the wrong side in the reflected view. Count residual invalid samples **and previously valid samples lost**. Preserve shadows and primary visibility. Use a pass flag if the player can go underwater. Check one asymmetric subject for a flipped axis.
3. Repeat at the shipping resolution. A scaling mismatch alone can sample a neighbor at an edge. Use actual render-target pixels, including device scale and split views, to size the mirror. Check portrait and landscape. Cap the longer side. Compare against an angular or probe fallback on the same path. Time the extra view including vegetation.
4. Restore waves, filtering, edge fallback and Fresnel one at a time. Inspect an off-screen source and the gap under a pier in motion. Bake a distance to triangle intersections with still water separately from sun and overhead occlusion. Shade can extend under a pier where there should be no breaking foam. Add moving hulls separately. Drive buoys and water with the same rest coordinates and clock, then check tilt and body clearance at a crest.

In [Farwater](https://github.com/dlcksghl159/realism-lab/blob/main/studies/docks/water.md), 165 classified samples were invalid over 12 matched 960 × 540 views. Clipping removed all 165 with no lost above-water samples. The small mirror produced 2,040 before clipping. Those counts describe different sampling grids. They cannot rank the appearance of shaded waves.

### Reflections at contact

On polished wood, a wet step or a still pool, put a thin test pole on the receiver. Also place a bright source well above it. Blur that looks good high on the pole can erase contact at its foot. Make sure the reflection moves with both objects. Check the **first visible reflected surface**, the reflected face of the pole and a bright object behind it.

For a fixed plane, try the optional WebGL 2 snippet `scripts/coat.glsl`. Supply a clipped, linear reflected image with trilinear mip filtering. The game uses first-hit height in alpha at level zero. The height, the **perpendicular** eye height and the filtering slope have to refer to the same plane. A vertical field of view in radians gives `focalPx = 0.5 * textureHeight / tan(fovY / 2)`. Use target pixels, including any reduction in mirror resolution.

```glsl
float radius = coatWidth(hitHeight, eyeHeight, slope, focalPx);
vec3 reflection = coatLine(mirrorMap, uv, 1.0 / sizeInPixels,
                           axis, radius, clamp(dot(V, N), 0.0, 1.0));
```

Here `axis` is a unit vector in image pixels along the projected plane normal. At normal incidence its direction is immaterial. `slope` is the standard deviation of one component of a small Gaussian slope perturbation. It has no general one-to-one mapping from an artist's roughness slider. Fit it on a highlight and test on a second distance. Width scales with `hitHeight / (eyeHeight + hitHeight)`. The transverse radius contracts at grazing angles. The formula is local to the center of a perspective view.

- Use the reflected light **once**. If the mirror already contains the night lighting, applying the environment dimmer again can nearly remove it. Replace the corresponding probe contribution instead of adding both at full strength.
- Mips blend foreground and background. Inspect the first-hit height at moving edges. Compare an independently stored nearest height, weights that reject incompatible depths, or a controlled fallback at the border. Do not sample the attached render target while drawing it.
- Record the no-pass image, one mip, and four taps at the actual play distance. Count mirrored draws, work per pixel and invalid samples. A probe can be enough for a small screen.

The [calibration and game captures](https://github.com/dlcksghl159/realism-lab/blob/main/studies/moon/polish.md) include signals for which the fixed blur does better.

## A living ground plane

1. Choose a dominant process. Soil compacts along traffic, water follows drainage, plants favor particular light and moisture. Define world-space fields for drainage, slope, shelter, wear and exclusion. Keep authored landmarks and walkable paths as hard constraints.
2. Place large trunks, rock groups and deadfall first. Scatter younger vegetation conditionally around the clusters. Add understory, contact litter, moss and wind response last. Use deterministic seeds by cell and stable neighbor rules across streamed borders. Keep a field debug view.
3. Inspect repeated silhouettes from the route and in reflection. Use age, species, health, scale and growth direction together. Uniform random yaw will not hide an obvious fork. Share low-frequency wind across the area, lag smaller branches by hierarchy, anchor roots and retain prior deformations for velocities.
4. Keep displaced ground, collision and contact shadows consistent. Test roots and stones in side view. Blend normal frames before terrain transitions. Budget alpha overdraw, shadow passes and streaming, then test simplified far silhouettes in motion.
5. For tracks, store localized disturbances at confirmed contacts. Couple depression direction, blade recovery, footprint lifetime and sound to the same support. Check rapid reversal, overlapping footsteps, a rigid road, streamed boundaries and a late spectator. Decals are sufficient if displaced contact and close silhouettes never enter the shot.

[Production placement system](https://www.guerrilla-games.com/read/gpu-based-procedural-placement-in-horizon-zero-dawn), [TRAIL interaction research](https://link.springer.com/article/10.1007/s00371-024-03506-z) and [a Korean billboard example](https://www.youtube.com/watch?v=DXsKd52lomQ&t=40s) motivate different scales of this test. Their runtime assumptions differ.

## Check neighboring levels of detail

Pin one leaf to a fruit by object IDs and keep the same plant seed. Rotate the leaf through both extremes of a gust. Register the root, the tip and a midrib point before each swap. Reject pairs with disjoint boxes. For plausible crossings test the actual triangles. A chord can miss the bulge or cut through empty air. Check containment separately for closed parts. Compare pair identities as well as totals.

If parts can change detail independently, try all four near and far pairings and any simultaneous fade. Check the transition both ways. In a [citrus tree test](https://github.com/dlcksghl159/realism-lab/tree/main/studies/citrus/) three pairs cut only with a coarse blade against fine fruit. Try switching a whole cluster together. Then watch another branch in motion, at game size, before paying to keep extra triangles.

## Which way do the ripples run?

Open [First Light offline](../scripts/current.html) and press **Play both**. The striped post holds the same place in the world as the camera crosses at six seconds. Compare **Shore** and **Boat** at 7 m/s. The fine arrow changes sign. Now [reverse the short wave](https://dlcksghl159.github.io/realism-lab/current/#en/cross). The fine arrow stays left even on shore. Try both causes before changing an asset.

Freeze the heading. Replay one segment twice, once with a fixed camera and once following the player. Compare the fine and broad height passes at each speed. A camera can overtake the short waves while the long ones keep running ahead. If the reversal survives at rest, check the headings by wavelength. If only the highlights change direction, inspect the normals and reflection sampling next.

For a linear height field, use [encounter.mjs](../scripts/encounter.mjs). Pass `length` and `amplitude` in metres, travel `direction` in XZ, and positive `omega` in radians per second if you override deep-water dispersion. Keep horizontal steepness at zero. Set `axis` to a world XZ direction and `velocity` to the camera's world XZ metres per second. `sigma` is the standard deviation of an isotropic Gaussian blur in metres before sampling the line.

```js
import { encounter } from './scripts/encounter.mjs'
const waves = [{ length: 128, amplitude: 1 }, { length: 16, amplitude: 0.5 }]
for (const sigma of [2, 12]) {
  const d = encounter(waves, { sigma, velocity: [7, 0], spacing: 0.25, step: 1/30 })
  console.log(d.fixedSign, d.movingSign, d.sampledSign) // + − − then + + +
}
```

Use `fixed` and `moving` for the mean negative product of spatial slope and time derivative divided by a common motion scale. Positive points along the axis. `sampled` uses centered differences at the requested `spacing` and `step`. A zero sign means weak or absent motion. The default margin of 0.10 is a test choice. Inspect `height` (four times RMS), `spaceRisk` and `timeRisk` before trusting the sign. Repeat at twice the spatial and temporal density. Phase averaging assumes independent components and cannot stand in for a short clip.

In [two offshore samples](https://github.com/dlcksghl159/realism-lab/tree/main/studies/swell/) camera travel created opposite signs at the two scales on 19 and 39 dates. Giving the low and high frequencies separate directions recovered fewer than half the reversals at rest on either coast. Changing blur or the sign margin changed the counts. Check your game's own movement and filters.

### A cheaper wave set

Compare the filtered motion at a width that neither version was tuned to. Keep a diagonal camera move in the test. At 0, 4 and 12 m a [21-wave fit](https://github.com/dlcksghl159/realism-lab/tree/main/studies/few-waves/) reproduced the motion score of 156 waves. At 2 m the score changed from −0.315 to −0.163. The sign survived. The gap exceeded the tolerance in the study. Try a slower run, then watch a fixed post for repeated patterns. Save the change in height over time too. A good fit for average motion can lose the spacing between crests.

## Put a marker on a moving crest

For one wave along X, let `k = 2π / wavelength`, `θ = k p − ω t + phase` and use `x = p − (s/k) sin θ`, `y = A cos θ`. A vertex tagged `p` moves sideways. A fixed post at `x` needs the inverse. Start at `p = x` and repeat `p = x + (s/k) sin θ(p)` with `|s| < 1`. For residual `r = p − (s/k) sin θ(p) − x`, a height error bound is `|A k r| / (1 − |s|)`. Stop against the required precision with an iteration cap and a bracketed fallback. Match phase time, displacement and the mesh diagonal. On a coarse mesh query the drawn triangle for visual contact. Keep the simulation’s support model explicit. [Test a post and crossing waves](https://github.com/dlcksghl159/realism-lab/tree/main/studies/ripples/).

Use [swell.mjs](../scripts/swell.mjs) with an array of waves. Set `direction` to an XZ vector for crossing waves. Use `sea.label(u, v, t)` for an attached point. At a fixed world coordinate, `rise` is the vertical rate of the surface passing the post. `velocity` follows the moving vertex. These can differ.

```js
const sea = swell([{ length: 4, amplitude: 0.2, steepness: 0.65 }])
const water = sea.at(0, 0, 0.25)
if (water.ok) {
  const { y, normal, rise } = water
  // Place the contact mark at y. Use normal to orient its tangent plane.
}
```

Reject a failed inverse or keep a verified fallback. Use local coordinates, one shared time and a sum of absolute steepnesses below one. Validate against the rendered triangles too. If the solver slows down far from the origin, translate the same test into a local frame and preserve the wave phase. [Compare four runtimes](https://github.com/dlcksghl159/realism-lab/blob/main/studies/ripples/inverse.md#translate-the-same-test).

For small grid ripples, a centered wave step with two neighbors in each axis needs margin below `Σ (c dt / dxᵢ)² = 1`, with speed `c` and spacings `dxᵢ`. Hold the step fixed and alternate complete buffers. A stable ratio on a side-view line can explode on a sheet. Check a checkerboard, the speed of a short crest and the mean level after a splash beside a wall. [Recurrence and boundaries](https://github.com/dlcksghl159/realism-lab/blob/main/studies/ripples/tank.md).

## Read the line that was drawn

Freeze a crest in [Wake](../scripts/wake.html). Compare the two height queries. Then keep the better query and rotate the view. A change in the gap at a **fixed world point** can come from a distance filter on the water mesh. Inspect the three vertices under that point and interpolate their actual displaced heights. In a side view inspect the two ends of the visible line. Sample both sides of the hull as well as its center. A [denser mesh](https://github.com/dlcksghl159/realism-lab/tree/main/studies/wake/contact/) can preserve a camera-dependent error.

For a straight span in the XZ plane take the two converged results `a` and `b` from `sea.at` at one time. Use horizontal distance `h` in meters and a unit direction `dx, dz` from the first request to the second. The [same module](../scripts/swell.mjs) offers two different checks.

- `slopeEstimate(a, b, h, dx, dz)` is a cheap signal to bisect a line for display. Equal endpoint heights and slopes can hide an entire wave. Inspect extra points inside the spans you keep.
- `chordBound(sea, time, h, a, b)` bounds height error along this segment for this wave model in exact arithmetic. Include endpoint uncertainty. Subdivide until below your budget or report the unresolved span at the depth limit. Check finite precision and the interior of 3D triangles separately.

Split first where the player can see contact. Keep the same independent test points as density changes. In a [width sweep](https://github.com/dlcksghl159/realism-lab/blob/main/studies/wake/strip.md), 302 px passed and 303 px failed when the allowed number of splits changed. Include the sizes around each transition. Weigh remaining error in world units and in final pixels against the cost of the extra vertices.
