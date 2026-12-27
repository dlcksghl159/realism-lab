# Scale, contact and light

## Start with the viewer and support

- Match camera height, vertical lines, horizon, field of view convention and aspect before judging prop proportions. If a wider lens is paired with a closer camera to maintain framing, the position change alters perspective. Record both. Use the same route to inspect peripheral stretching.
- Turn depth of field off. A wide in-focus environment with only one tiny sharp strip may read as a miniature. Match focus distance, aperture, sensor assumption and gameplay focus needs. Aiming and accessibility outrank a photographic effect.
- Trace the mass through its feet, axle or base to the world. In side view inspect the lowest vertices, ray hit, collision proxy, pivot and any nonuniform scale. A tire needs a contact patch. A light cable can rest at several points. Fix support geometry before adding occlusion.
- Render direct light only, then indirect light only. A gap that follows the key can come from bias. A gap that stays in the silhouette can be geometry. A dark halo that disappears off-screen may be a screen-space occlusion artifact. Put baked visibility only on the indirect component it represents and invalidate when the support moves. Check for doubled texture AO and SSAO.

## Choose the shadow repair

| Symptom | Diagnostic | Controlled change and cost |
| --- | --- | --- |
| Detached shadow | Isolate the caster and check front/back faces at a low sun angle | Sweep constant and slope/normal bias separately. Find the smallest setting without unacceptable acne at this resolution. Test near and far cascades. |
| Stair steps or swimming | Freeze the light. Pan by subpixel offsets. Inspect shadow texel density and cascade centers | Tighten light bounds or stabilize cascade projections. Verify transition seams and worst-case draw cost. |
| Contact and distant penumbra equally wide | Place a near and raised blocker under a broad source | For approximately parallel planes a rough width scales as source width times blocker-to-receiver distance divided by light-to-blocker distance. Try a larger emitter at fixed total energy. In real time compare PCSS blocker search with fixed PCF, or a sampled area light and denoising. Reject light leaks and temporal crawling. |
| Black outline with a fill light | Disable AO, contact shadows and baked occlusion separately | Restore just the missing scale of indirect visibility. A screen-space ray loses off-camera information. Check screen borders and thin contacts. |

Filtering increases visibility smoothness. It cannot recreate missing blockers. A contact shadow can bridge a resolution gap only if the relevant information is available to that pass.

## Interior and exterior

1. Lock exposure, tone mapping and white balance. Check direct and indirect illuminance contributions on a neutral patch before adding fill. Check a dark doorway and a bright patch of sky on the same path.
2. In a leaking room inspect thickness, open seams, normal direction, mesh partitions, light visibility and representation in the actual tracing path. In Unreal inspect Lumen Scene, Surface Cache coverage and distance fields as applicable. Split pathological combined interiors or adjust cards before raising the global quality budget. Switch off screen traces briefly to isolate missing fallback geometry. Return to the production tracing path to judge the result.
3. Move the reflected object just outside the viewport. If it vanishes, treat reflection availability separately from roughness. Compare bounded, parallax-corrected probes for small static rooms, a planar pass for an important plane or traced rays for view-dependent detail. Check stale probes when doors move. Fallback exposure and blur should not jump at screen edges.
4. After material calibration, restore adaptation with metering appropriate to the player. Cross thresholds in both directions. Test bloom and flare with small bright emitters, and verify HUD and silhouettes. Compare in the actual output space. A view transform can compress two very different HDR highlights into the same display value.
5. Use atmospheric depth from participating media or height-dependent extinction. With uniform extinction coefficient σ per metre, transmitted light over distance d scales as exp(−σd). In-scattering adds radiance. Test a dark foreground against two depth bands, then a side-lit path. If the HUD or nearby contact fades equally, inspect compositing order.

## Sources

[Shadow map implementation notes](https://therealmjp.github.io/posts/shadow-maps/), [bias diagrams](https://renderdiagrams.org/2024/12/18/shadowmap-bias/), [PCSS](https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf), [blue-noise sampling for area shadows](https://blog.demofox.org/2020/05/16/using-blue-noise-for-raytraced-soft-shadows/), [Lumen technical details](https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-technical-details-in-unreal-engine), [exposure controls](https://dev.epicgames.com/documentation/en-us/unreal-engine/auto-exposure-in-unreal-engine). Check engine and renderer versions before changing switches.
