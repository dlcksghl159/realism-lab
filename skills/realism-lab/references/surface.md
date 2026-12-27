# Material intake and relighting

## glTF first pass

Run `python scripts/gltf_audit.py model.glb`. A signal is a question to verify in the decoded asset and target importer. This reader never opens buffers or URI dependencies. Use a format validator separately when validity matters.

| Signal | What to inspect before editing |
| --- | --- |
| `JPEG_ALPHA_PATH` | The core base image appears to be a JPEG, and this primitive has MASK or BLEND without an obvious alternate source. Inspect actual bytes, alternate material variants, shader overrides, vertex alpha, uniform factors and any separate opacity image. Glass transmission and leaf cutout are different tasks. |
| `COLOR_AND_DATA` | The same image index serves both color and data. A GPU can expose different views. Verify the decoded value in each sampling path. Duplicating an image may waste memory. |
| `MISSING_UV` | Check decoded attributes, compression and texture transforms. Inspect the actual sampled UV set. Never guess by copying UV0 over a lightmap UV. |
| `GENERATE_TANGENTS` | Many exporters omit tangents. Verify runtime generation against the bake, UV set and mirrored handedness. Look for seams under a moving narrow light. |
| `NO_NORMAL`, `POSITION_UNRESOLVED` | Flat faces can be deliberate. Check required extensions and attributes before using counts. Mesh definitions omit scene instancing and visibility. |

### Channel test

1. Use an unlit pass for base color, apply a neutral diagnostic material, then restore each input independently. For core glTF 2.0, base color RGB and emissive RGB use sRGB textures. Base alpha is linear. Metallic-roughness G is roughness and B is metalness. R supplies occlusion **only** if that image/channel is referenced as occlusion. Use linear sampling for these data maps and normals. Check multipliers and extension semantics after import.
2. Probe a known mid-value. A stored sRGB value of 0.5 decodes to about 0.214 in linear light. Applying that decode to a roughness channel changes its lobe drastically. Check prefiltered levels and compression too. A packed texture name is weak evidence.
3. For a tangent-space normal, decode signed components, honor normal scale, check the tangent frame, determinant sign and UV set, normalize after transformation. glTF uses +Y tangent normals. Confirm the destination convention with a known raised ridge lit from both sides before flipping green. A mirrored seam can indicate a mismatched bake even when the channel convention is right.
4. Use smooth, rough and metal patches under a moving area source. Test the whole reflected environment. A bare conductor needs colored specular response. Paint, oxide and dirt on metal can be dielectric. Blend coverage at boundaries. Keep albedo free of stationary highlights. Test coating and base as different lobes when supported.
5. A normal changes shading. At the nearest grazing angle, inspect silhouette, contact and self-shadow. Use a bevel or explicit relief where those cues matter. Evaluate parallax occlusion on suitable surfaces with steps capped by screen distance and a fallback near tangent views. Check UV boundaries, depth passes and motion vectors.
6. Check textile sheen at grazing angles, directional brushing with rotated tangents, and transparent interfaces with an object behind them. Avoid one generic gloss fix. Low-frequency material breakup should follow handling, drainage, abrasion or manufacturing direction.

### Separate an incorrect fit from an insufficient model

1. Choose a near view, a three-quarter view and a grazing view. Lock exposure and the patch on the object. At each view move a narrow light across the strongest reflection, then move it out of the plane containing the normal and viewer. Reserve a broad sky or second room for validation.
2. Compare the peak position, width along two axes, color away from the highlight and loss of energy at the rim. Keep the unclipped linear response when available. Also inspect the final display image without changing exposure per material. A bright outlier and a dark diffuse region deserve separate errors.
3. Rotate the object or the UV tangent field by 90° with the light fixed. If the measured streak rotates with brushing but the render stays round, test anisotropy and its orientation. If the streak stays aligned with the source, change light shape first. Use a second smooth surface to check whether the light itself is elongated.
4. If a very sharp white highlight sits over a colored broad lobe, test an explicit clear layer, then inspect edge reflectance and energy. If saturated color changes with angle, check thin film or pigments before tinting the entire dielectric. For fibers, test the grazing lobe under a large soft source.
5. Reject a more complex model if the original discrepancy survives another view, the importer drops its inputs or the extra cost compromises the shot. The [measured-light example](findings.md#test-light-directions-the-fit-has-not-seen) illustrates this distinction without requiring the study files.

### Leaves, fences, hair cards

- **Wrong up close.** Inspect the opacity channel alone. Confirm UVs and whether the author intended opaque, a binary cutout, alpha blending or optical transmission. For cutout use the same threshold in depth, shadow, color, velocity and relevant prepasses. In glTF MASK the fragment survives at equality. Never apply a blanket threshold to layered glass or soft hair.
- **Good nearby, sparse at distance.** Compare mip zero with native sampling. Test coverage-aware mips at the production threshold. Use `alpha_mips.py` for a first estimate. Inspect local silhouette, nearest and trilinear transitions, block compression, atlas padding, texture address mode, edge dilation and projected density. Alpha-to-coverage needs the right multisampling path. Temporal stochastic coverage can crawl or ghost.
- **Flat backlight.** Freeze the cutout. Add a thin-sheet transmission approximation within the mask only. Match front and back colors, normal orientation, thickness variation, broad scattering and shadow tint. Energy shared between reflection and transmission is preferable to adding a second full lobe. Test a leaf against sky and against another leaf. Reject glowing shade or loss of veins.
- **Motion-only failure.** Freeze wind separately from the camera. Match current and previous deformations, jitter and per-instance phase in all passes. For distant silhouettes test clustered geometry or impostors through a lateral move, overlapping crowns and a light change.

References include [glTF 2.0 materials](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#materials), [Khronos sample assets](https://github.com/KhronosGroup/glTF-Sample-Assets), [Castaño on alpha mipmaps](https://www.ludicon.com/castano/blog/articles/computing-alpha-mipmaps/), [Unity coverage control](https://docs.unity.com/en-us/engine/6000.0/script-reference/unityeditor/textureimportersettings/mipmapspreservecoverage) and [Three.js color management](https://threejs.org/manual/pages/color-management.html).
