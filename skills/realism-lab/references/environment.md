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

## A lake or a planar mirror

1. Put a two-color post across the waterline. Freeze the eye. Flatten the waves, set the reflection weight to one and use an unlit pass with nearest sampling. Classify hardware **in the reflection only** by the sign of its distance to the plane. Use a third value for everything else. Verify a disabled mirror gives none of the two classes.
2. First match the mirror grid to the output. A reflected ray can hit submerged geometry before reaching the plane. Clip the wrong side in the reflected view. Count residual invalid samples **and previously valid samples lost**. Preserve shadows and primary visibility. Use a pass flag if the player can go underwater. Check one asymmetric subject for a flipped axis.
3. Repeat at the shipping resolution. A scaling mismatch alone can sample a neighbor at an edge. Use actual render-target pixels, including device scale and split views, to size the mirror. Check portrait and landscape. Cap the longer side. Compare against an angular or probe fallback on the same path. Time the extra view including vegetation.
4. Restore waves, filtering, edge fallback and Fresnel one at a time. Inspect an off-screen source and the gap under a pier in motion. Bake a distance to triangle intersections with still water separately from sun and overhead occlusion. Shade can extend under a pier where there should be no breaking foam. Add moving hulls separately. Drive buoys and water with the same rest coordinates and clock, then check tilt and body clearance at a crest.

In [Farwater](https://github.com/dlcksghl159/realism-lab/blob/main/studies/docks/water.md), 165 classified samples were invalid over 12 matched 960 × 540 views. Clipping removed all 165 with no lost above-water samples. The small mirror produced 2,040 before clipping. Those counts describe different sampling grids. They cannot rank the appearance of shaded waves.

## A living ground plane

1. Choose a dominant process. Soil compacts along traffic, water follows drainage, plants favor particular light and moisture. Define world-space fields for drainage, slope, shelter, wear and exclusion. Keep authored landmarks and walkable paths as hard constraints.
2. Place large trunks, rock groups and deadfall first. Scatter younger vegetation conditionally around the clusters. Add understory, contact litter, moss and wind response last. Use deterministic seeds by cell and stable neighbor rules across streamed borders. Keep a field debug view.
3. Inspect repeated silhouettes from the route and in reflection. Use age, species, health, scale and growth direction together. Uniform random yaw will not hide an obvious fork. Share low-frequency wind across the area, lag smaller branches by hierarchy, anchor roots and retain prior deformations for velocities.
4. Keep displaced ground, collision and contact shadows consistent. Test roots and stones in side view. Blend normal frames before terrain transitions. Budget alpha overdraw, shadow passes and streaming, then test simplified far silhouettes in motion.
5. For tracks, store localized disturbances at confirmed contacts. Couple depression direction, blade recovery, footprint lifetime and sound to the same support. Check rapid reversal, overlapping footsteps, a rigid road, streamed boundaries and a late spectator. Decals are sufficient if displaced contact and close silhouettes never enter the shot.

[Production placement system](https://www.guerrilla-games.com/read/gpu-based-procedural-placement-in-horizon-zero-dawn), [TRAIL interaction research](https://link.springer.com/article/10.1007/s00371-024-03506-z) and [a Korean billboard example](https://www.youtube.com/watch?v=DXsKd52lomQ&t=40s) motivate different scales of this test. Their runtime assumptions differ.
