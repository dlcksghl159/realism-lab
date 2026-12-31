# Material intake and relighting

## glTF first pass

Run `python scripts/gltf_audit.py model.glb`. A signal is a question to verify in the decoded asset and target importer. This reader never opens buffers or URI dependencies. Use a format validator separately when validity matters.

Follow one slot from material to texture to image. The [image check](evidence.md#which-image-did-the-importer-choose) separates core, Basis Universal, WebP and DDS sources. Confirm the selected index in the import log or frame capture. A warning can apply to the fallback alone.

| Signal | What to inspect before editing |
| --- | --- |
| `JPEG_ALPHA_PATH` | The core base image appears to be a JPEG, and this primitive has MASK or BLEND without an obvious alternate source. Inspect actual bytes, alternate material variants, shader overrides, vertex alpha, uniform factors and any separate opacity image. Glass transmission and leaf cutout are different tasks. |
| `COLOR_AND_DATA` | The same source field points to one image for color and for data. Check the decoded value in both sampling paths. A GPU can expose different views. For Basis Universal also check the [KTX2 color metadata](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_texture_basisu/README.md#additional-requirements) against each role. |
| `ALTERNATE_SOURCE_UNRESOLVED` | A recognized alternate lacks a usable image index. Inspect the extension object and image table. A working fallback can hide this in a preview. |
| `MISSING_UV` | Check decoded attributes, compression and texture transforms. Inspect the actual sampled UV set. Never guess by copying UV0 over a lightmap UV. |
| `GENERATE_TANGENTS` | Many exporters omit tangents. Verify runtime generation against the bake, UV set and mirrored handedness. Look for seams under a moving narrow light. |
| `ANISOTROPY_FRAME`, `TANGENT_SIGN` | Confirm a defined tangent frame on the decoded primitive. Look for NORMAL and TANGENT, or a base normal texture for derivation. Verify the VEC4 tangent sign across mirrored seams. |
| `ANISOTROPY_UV`, `ANISOTROPY_ZERO` | Direction and normal maps should agree on their UV set. The strength multiplier defaults to zero. Inspect material animation and the sampled blue channel before changing it. |
| `NO_NORMAL`, `POSITION_UNRESOLVED` | Flat faces can be deliberate. Check required extensions and attributes before using counts. Mesh definitions omit scene instancing and visibility. |

### Channel test

1. Use an unlit pass for base color, apply a neutral diagnostic material, then restore each input independently. For core glTF 2.0, base color RGB and emissive RGB use sRGB textures. Base alpha is linear. Metallic-roughness G is roughness and B is metalness. R supplies occlusion **only** if that image/channel is referenced as occlusion. Use linear sampling for these data maps and normals. Check multipliers and extension semantics after import.
2. Probe a known mid-value. A stored sRGB value of 0.5 decodes to about 0.214 in linear light. Applying that decode to a roughness channel changes its lobe drastically. Check prefiltered levels and compression too. A packed texture name is weak evidence.
3. For a tangent-space normal, decode signed components, honor normal scale, check the tangent frame, determinant sign and UV set, normalize after transformation. glTF uses +Y tangent normals. Confirm the destination convention with a known raised ridge lit from both sides before flipping green. A mirrored seam can indicate a mismatched bake even when the channel convention is right.
4. Use smooth, rough and metal patches under a moving area source. Test the whole reflected environment. A bare conductor needs colored specular response. Paint, oxide and dirt on metal can be dielectric. Blend coverage at boundaries. Keep albedo free of stationary highlights. Test coating and base as different lobes when supported.
5. A normal changes shading. At the nearest grazing angle, inspect silhouette, contact and self-shadow. Use a bevel or explicit relief where those cues matter. Evaluate parallax occlusion on suitable surfaces with steps capped by screen distance and a fallback near tangent views. Check UV boundaries, depth passes and motion vectors.
6. Check textile sheen at grazing angles, directional brushing with rotated tangents, and transparent interfaces with an object behind them. Avoid one generic gloss fix. Low-frequency material breakup should follow handling, drainage, abrasion or manufacturing direction.

If the metal looks right up close but sparkles as the camera pulls back, freeze the light. Repeat the move first without normal detail, then with normals restored and roughness held constant. [Trace the glints](temporal.md#glittering-glints) and test [a second material](findings.md#a-bright-outlier-can-pick-the-wrong-shader) before adjusting roughness across the scene.

### A bevel reads as a pit

[Try a carved tile offline](../scripts/raised.html) or [turn it in a browser](https://dlcksghl159.github.io/realism-lab/raised/). First judge the center and try an unchanged repeat. Then switch the light between map and screen. Check material and height separately. At the bottom, invert the geometry and add a half-turn together. In this orthographic example, plain opposite shapes really can yield the same pixels. A reference step, tilt or different light breaks that match.

If an edge cue moves to the other side under rotation, [align it on screen](https://github.com/dlcksghl159/realism-lab/tree/main/studies/raised/board/) before crediting the change to its shape. Try more than one heading. A tiny raster difference exactly on a diagonal can survive an otherwise perfect half-turn. Test identical draws and deliberately different pictures before interpreting it.

Check a known raised edge under lights from ±X and ±Y. Confirm the tangent frame, mirrored UVs and the actual height in profile. Then turn a **single finished picture**. If two people disagree about what stands proud, let each see the other angle and an unchanged repeat before naming the expected shape. A shader change cannot explain a new judgment of the same unchanged pixels.

In [one comparison of published observations](https://github.com/dlcksghl159/realism-lab/tree/main/studies/raised/), the half-turn was the stronger test on average. For two particular views a 60° turn exposed more disagreements. Capture both first turns from a common approach. Try a local step or an exposed side face and check whether the viewer can still tell ice from stone at play size. Use [an overhead map](camera.md#top-down-and-touch) to test a light fixed to the screen. A lamp in a world-lit scene can make a rotating sun look wrong.

### Separate an incorrect fit from an insufficient model

1. Choose a near view, a three-quarter view and a grazing view. Lock exposure and the patch on the object. At each view move a narrow light across the strongest reflection, then move it out of the plane containing the normal and viewer. Reserve a broad sky or second room for validation.
2. Compare the peak position, width along two axes, color away from the highlight and loss of energy at the rim. Keep the unclipped linear response when available. Also inspect the final display image without changing exposure per material. A bright outlier and a dark diffuse region deserve separate errors.
3. Rotate the object or the UV tangent field by 90° with the light fixed. If the measured streak rotates with brushing but the render stays round, test anisotropy and its orientation. If the streak stays aligned with the source, change light shape first. Use a second smooth surface to check whether the light itself is elongated.
4. If a very sharp white highlight sits over a colored broad lobe, test an explicit clear layer, then inspect edge reflectance and energy. If saturated color changes with angle, check thin film or pigments before tinting the entire dielectric. For fibers, test the grazing lobe under a large soft source.
5. Reject a more complex model if the original discrepancy survives another view, the importer drops its inputs or the extra cost compromises the shot. The [measured-light example](findings.md#test-light-directions-the-fit-has-not-seen) illustrates this distinction without requiring the study files.

### When the reflection stretches along a surface

1. Place a square emitter at the mirror direction. Turn the object about its normal without moving the light or camera. Check whether the stretch follows the surface. Rule out an elongated light, a bent silhouette and a stretched normal map first.
2. Keep one isotropic material as the control. Try a wider lobe along the measured axis. Rotate only that axis by 90° as a diagnostic. Inspect shape, peak brightness, off-peak color and a mirrored UV seam separately. Hold out an oblique view and repeat with a different light. If you have only a few views, try the known axis before fitting extra angles. See [the small measured comparison](findings.md#when-direction-matters).
3. For [KHR_materials_anisotropy](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_anisotropy/README.md), use linear data. Decode RG to a signed direction in the tangent frame, then apply the rotation in radians. Blue multiplies strength. A rotation of zero with no map broadens the lobe along the tangent. Check actual importer support, tangent sign, roughness floors and normal filtering. Preview with both direct lighting and a reflection environment.
4. With two **perceptual roughnesses** in the convention α = r², `python scripts/gltf_audit.py --lobe 0.10 0.36 90` returns a width-only material fragment. The input angle is the first axis in degrees from +tangent. glTF points along the *larger* width. This example gives roughness 0.10, strength about 0.348 and rotation 0. Existing textures, multipliers, visibility, F0, diffuse response and energy compensation can change the result. Treat the fragment as a test value. Never replace the whole material with it. Declare the extension in `extensionsUsed` when authoring a file.

### Leaves, fences, hair cards

- **Wrong up close.** Inspect the opacity channel alone. Confirm UVs and whether the author intended opaque, a binary cutout, alpha blending or optical transmission. For cutout use the same threshold in depth, shadow, color, velocity and relevant prepasses. In glTF MASK the fragment survives at equality. Never apply a blanket threshold to layered glass or soft hair.
- **Good nearby, sparse at distance.** Compare mip zero with native sampling. Test coverage-aware mips at the production threshold. Use [the mask tool](evidence.md#surface-files) to compare centered coverage with eight small translations. Check the [losing maple case](https://github.com/dlcksghl159/realism-lab/blob/main/studies/court/sprays.md). Inspect local silhouette, nearest and trilinear transitions, block compression, atlas padding, texture address mode, edge dilation and projected density. Alpha-to-coverage needs the right multisampling path. Temporal stochastic coverage can crawl or ghost.
- **Flat backlight.** Freeze the cutout. Add a thin-sheet transmission approximation within the mask only. Match front and back colors, normal orientation, thickness variation, broad scattering and shadow tint. Energy shared between reflection and transmission is preferable to adding a second full lobe. Test a leaf against sky and against another leaf. Reject glowing shade or loss of veins.
- **A denser tree wins the still and shakes on turns.** First project the same branch points at full depth, at one depth and at a few depth slices. Test the same yaw pairs at landmark distance and skyline distance. If layers help shape but hurt the [change between poses](temporal.md#thin-silhouettes), keep the simpler choice for that range. Repeat after atlas sampling and the actual alpha cut, including any MSAA resolve. Count distant fill, shadow and reflection draws. A tiny geometric improvement may have to pay for thousands of overlapping quads.
- **Motion-only failure.** Freeze wind separately from the camera. Match current and previous deformations, jitter and per-instance phase in all passes. For distant silhouettes test clustered geometry or impostors through a lateral move, overlapping crowns and a light change.

References include [glTF 2.0 materials](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#materials), [Khronos sample assets](https://github.com/KhronosGroup/glTF-Sample-Assets), [Castaño on alpha mipmaps](https://www.ludicon.com/castano/blog/articles/computing-alpha-mipmaps/), [Unity coverage control](https://docs.unity.com/en-us/engine/6000.0/script-reference/unityeditor/textureimportersettings/mipmapspreservecoverage) and [Three.js color management](https://threejs.org/manual/pages/color-management.html).

## When only one wing looks blocky

Mark the islands meant to share paint. On a body face and a wing face compare the shortest and longest surface step of a texel using the **imported** width and height. On a flat triangle solve the two edge equations for the map from texel offsets to surface offsets. Take its singular values. Two raw axis lengths can agree even when a diagonal stretches. Reject collapsed UVs. Record mirroring separately.

Count each stacked face with its own area. Review the camera projection at two angles. The [painted bird and OBJ probe](https://github.com/dlcksghl159/realism-lab/tree/main/studies/paint-scale/) put 5 × 20 mm on the wing and 10 × 10 mm on the back. Both report 100 texels per metre by area. Foreshortening can make the wing look square in one view. Preserve deliberate stacking and adjust shared bounds together if the style calls for it.

## What detail survives a smaller drawing?

Choose one material to change and one to protect. Match the light, pose, size and background. Compare the color, a small contrast feature and the silhouette separately. Look for the smallest named part **in the comparison mask**. A clean interior score can leave out every button on a coat.

- Keep a plain render, a full render and a cheap version. If a color adjustment helps the wool, try it on the wool alone. Recheck the glass eye beside it at a different angle and on a different pose. Count mixed pixels separately from those entirely on the eye.
- Change the sample seed at fixed geometry before blaming the material. If a tiny glint moves just as much under a seed change, increase samples or separate the denoiser. Test the outline over two backgrounds in motion. For baked sprites check the actual atlas, mip, compression and platform filter.
- For a size sweep, compare a common area on the toy too. A one-pixel border excludes a larger fraction at the smaller size. Keep a real-size view beside a nearest-neighbor enlargement. Inspect the transition between levels at speed.

In [one felt toy](https://github.com/dlcksghl159/realism-lab/tree/main/studies/thimble/cloth/) a tint improved average color error in twelve small running poses. Of the 47 pixels at least half on the eye, it made 37 worse. Applying the same adjustment only to the felt pieces brought that count down to three. Recheck the other parts at each size. At twice the width the masked tint still left the boots slightly farther from the full render than plain shading did.

## A thread and a rib on moving cloth

Draw two marks on one thread and pull the top of a patch sideways. A separate embroidered line should follow those moving marks. Leave a line already painted into the warped image alone. In 3D, add raised ribs across the patch and shine a low light along a crest. Then turn both light and ribs by a quarter turn. Track a slope in material coordinates.

For a locally flat patch let `F` map small displacements in the original cloth to the deformed surface, in matching physical units. A yarn pointing along `d` follows `normalize(F d)`. For physical height derivatives `g` solve `(FᵀF) a = g`. The slope in the surface is `F a`. Preserve its magnitude when forming `normalize(baseNormal − F a)`. Reject collapsed charts and test mirrored seams. Curved surfaces and baked tangent-space normals need their own model.

Check a long line between landmarks at the final zoom. The [stitched cuff](https://github.com/dlcksghl159/realism-lab/tree/main/studies/drape/) passes three positions yet slips by 2.24 pixels between them.

## Fold a painted strip

When a ribbed shade, bellows or sleeve compresses, track both ends **and** the two sides of a crease. A total length can hide local stretch and compression. Mark the material coordinates before deforming it. Compare a stationary texture, a painted point on a support and a second painted point midway to a fold.

```js
import { crease } from './scripts/pleat.mjs'
// Radius and height in a meridian. Rest spacing is 20, current spacing 10.
const p = crease({r:70,y:140}, {r:73,y:130}, Math.hypot(20,3))
console.log(p.r, p.y, p.room)
```

Two equal straight links meet on the perpendicular bisector in that section. The inward solution changes crease height on a taper. Reject a crossed support or an impossible length. Check the circumference separately. In the [paper example](https://github.com/dlcksghl159/realism-lab/tree/main/studies/shade/) a profile kept both lengths but a crease lost over 11% of its circumference. Use the approximation only where the missing wrinkles are acceptable. Include self-cover, silhouettes and [spill from the front light](space.md#when-a-screen-reveals-a-subject-too-soon) in the moving test.

[Try the taper](../scripts/shade.html#en/paper/306/taper/chord/60/-14/80/24/18/100/move). Swap the crease methods. Mark the shortest half, then the smallest circumference. For a texture check, [hold frame 306](../scripts/shade.html#en/shots/306/wipe/54) and compare the red bud on both sides of the divider. The live and film views share the print, camera plan and fold timing. Lighting, fine relief and focus differ. Track the bud against a rib in the live view through frame 312 while the shade turns at a fixed fold.

## A second cut in a moving piece

Paint a rail across its future break. Save its intact material coordinates. Break it, let one part turn, then cut **that** part again. Newly created points need a position in the original stock. Track the chain of transforms or carry material coordinates through the split. Compare both cut faces against the same section of the master. Merely comparing them to each other can accept a shared mistake.

Use [the tray](https://dlcksghl159.github.io/realism-lab/tray/) to compare a solid pattern and thin veneer. Copying a decorative facing through the interior misstates the material. Keep the wood, facing, edges and damaged finish separate when they differ. After a timing change compare at the same time on the shot clock **and** the same age since release. Moving a failure outside one frame can make a broken mapping look fixed. [Production checks](https://github.com/dlcksghl159/realism-lab/blob/main/studies/tray/production.md).

## When contact disappears in shade

Move the object under a larger shadow, then lift it, turn it and move it away. Compare indirect light alone, direct alone and the final image. A sun shadow has little effect in an already sunless spot. A permanently painted patch can stay behind after a vehicle leaves.

For rigid props moving over mostly level surfaces, try a tiny field of indirect visibility. Bake the **isolated** caster from points under it. Use the same finite falloff for reference rays through the combined scene. At runtime transform a receiver into caster space with the inverse of the current rigid transform. Map its horizontal position to texture coordinates, bilinearly sample visibility at two heights, interpolate between those heights and fade to one outside the patch. Limit the effect to valid receiver normals, layers and height. Combine with the receiver's own visibility before direct lighting and tone mapping. Apply it once.

Compare the minimum and product of the two visibilities to the combined reference. One may darken overlapping blockers twice. The other can miss different blockers in separate directions. Check the wheels, nearby steps and the ground that was just vacated separately. Move the camera to see which samples are actually visible. Include a jump or bank beyond the authored range. Fade the field, change its height model or replace it where the assumption fails.

In a [model railway test](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/occlusion.md), a single plane reduced mean error overall but lost to a simple ellipse on visible stone below rail level. A second height helped there. When the vehicle was lifted, using the unchanged field did more harm than omitting it. Use the failure to decide which cases to test for your own scene.
## A special light in a dark room

A character may need a reflection that the room cannot supply. Keep the exposure and the material fixed. Switch the extra light off, then back on. Follow both the chosen surface and its closest competitor through the turn. If an amber reflection identifies one object, give the other a neutral reflection of the same brightness and then the amber one. Check where the distinction disappears.

Measure on the final image at play size. Keep a sample narrower than the streak alongside the original sample. A larger sample can average the streak into the background. In [a pair of floats](https://github.com/dlcksghl159/realism-lab/tree/main/studies/lamp/) a five-pixel square missed one duplicate on the smallest view. A three-pixel square caught it. A measured distinction still needs a player check.

## Does the reflection belong to the room?

Use a mirror sphere, a rough floor and a small brushed metal part in the same shot. Record a neutral image, move the object toward a wall, then move the camera alone. Inspect the sign of travel, shape and contrast of a window. Lock exposure. Keep a seam, a pole, a bright light and a deep recess in the test.

- **Highlights face the wrong way.** Put an asymmetric marker on each axis before converting a panorama. Check image row order, orientation, handedness, normal map convention and the sign of the view vector. Compare scene-linear values before applying the display transform. A clamped eight-bit background loses much of a small bright source.
- **All surfaces reflect the same patch.** Follow the roughness channel through import, decode and shading. Match the prefilter's roughness map. Ordinary image mips average neighbouring texels. A specular convolution has a lobe in solid angle. Use the engine's own prefilter, visibility and integrated BRDF when available. Check very bright pins for fireflies. A split approximation can miss stretched glints at grazing angles.
- **The room follows the camera.** A distant sky is nearly translation invariant. For a rectangular room try intersecting the reflected ray from the surface with the wall proxy, then sampling toward that hit **from the probe centre**. Fade the correction near exits. Move a prop halfway across the room. A foreground object projected onto the wall can jump or stretch. Keep blend weights separate from the proxy dimensions. A [planar pass](mirror.md) can be a better fit for a moving train in a flat canal.
- **Too expensive to refresh.** Separate the static room, moving subjects and high-frequency direct lights. Test a baked room, a limited dynamic reflection and a cheaper fallback from the actual gameplay camera. Watch memory, GPU work and CPU preparation. An emissive window in a probe and a direct light can count the same energy twice. Inspect one source at a time.

### Small offline reference

[radiance.mjs](../scripts/radiance.mjs) samples a complete **2:1** scene-linear RGB panorama. Consecutive triplets start at the lower left. In a right-handed Y-up frame the centre faces −Z and three quarters across faces +X. Reverse a top-first image by rows before calling it. Use positive, finite RGB and a nonzero direction. Memory scales with pixels. Start small and reuse each kernel. This is for a CPU check or asset build.

```js
import { panorama, direction, rgb9e5, linearRGB } from './scripts/radiance.mjs'

const rgb = Float32Array.from({ length: 32 * 16 * 3 }, (_, i) => [1, .5, 2][i % 3])
const env = panorama(rgb, 32, 16)
const rough = env.kernel(.6, { samples: 128 })
const value = rough(direction(.5, .5))
console.assert(Math.abs(value[0] - 1) < 1e-8)
console.assert(linearRGB(rgb9e5(value))[2] === 2)
```

The helper filters the incident radiance for an isotropic GGX distribution with `alpha = roughness²` and view aligned to normal. It weights incoming light by the cosine and normalizes by accumulated weight. Set `footprint: false` for raw bilinear samples. The default also selects source levels by sample and texel solid angle. The helper halves dimensions only while both are even. A single level can leave sparse bright sources noisy. Use a constant map as a unit test and an independent integral to check a directional input. The optional three-channel shared-exponent packing loses dim values next to a very bright channel and saturates at 65,408. No BRDF, exposure, occlusion, diffuse field or material tint is included.

See [the original room and measurements](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/probe.md), [Lagarde on probe placement](https://seblagarde.wordpress.com/2012/09/29/image-based-lighting-approaches-and-parallax-corrected-cubemap/), [Filament's implementation](https://github.com/google/filament/blob/main/libs/ibl/src/CubemapIBL.cpp), [the split-sum approximation](https://bruop.github.io/ibl/) and [the Three.js prefilter](https://threejs.org/docs/pages/PMREMGenerator.html). Inspect your installed revision before matching level numbers.

## When color changes with the direction of light

Try ordinary diffuse and specular shading as a control. A highlight will travel on a curved surface even with constant material color. For feathers or woven cloth, separate the large shape normal, the direction of the material and the short fibers near it. Inspect both sides of a fold. Transform a tangent with the deformation and reproject it onto the deformed tangent plane. If estimating directions from screen derivatives, compute them before divergent exits, reject degenerate UVs and provide a fallback at seams.

1. Lock pose, camera, exposure and shadow settings. Move a single source at constant elevation. Switch on just the extra material response. An RGB color ramp can be a practical artistic choice. Keep it distinct from a spectral model.
2. Mark a stable patch in both images. Compare channel differences in addition to brightness and highlight location. Record the color stage and bit depth. Inspect motion at normal range and close up. A measured color change can still be distracting.
3. Count values near the output ceiling. Identify the earliest clipping point, including intermediate 8-bit targets. Try rolling off the peak before quantization while scaling all three channels together. Then compare dim areas, the brightest glint and the same surface in a different lighting setup. A lower count can also mean an image went dull.

In [Reedlight](https://github.com/dlcksghl159/realism-lab/blob/main/studies/reed/light.md) an ordinary highlight moved about 176 pixels over a close view. We kept a separate blue-minus-green measurement for the angular response. A subsequent adjustment cut the number of wing pixels near the output ceiling at one angle from 1,842 to 63 out of 80,874. These values describe that model and grade. [Compare the two passes](https://dlcksghl159.github.io/realism-lab/reed/bench.html#shine).

## Follow a glint across a painted dot

A carved bowl may have deep color under level glaze. A shallow depression with the same color can reflect a moving light on its two sides. Which layer is your normal map describing?

- Keep the pigment fixed. Show the bare shape, a smooth coat and the proposed outer surface under a narrow moving light. Mark both flanks of one dot. Check the angle of the brightest reflection on each side and count which side lights first. Test the whole sweep. An average can improve while the glint travels the wrong way.
- Match the bright angles first, then compare the width of each flash. A correct slope can still carry the wrong gloss. Try a flush inlay, a deeper cut and a broader source before applying a fit to every object. An estimate from one pair of glints depends on the base curvature, lens and light.
- Move the camera in quarter-pixel steps at play distance. Repeat with more shading samples. A centered flat footprint can collect the very same slopes from a raised dot and a hollow, in reversed positions. Resolve one flank or move the lamp closer. Keep incidence direction and distance falloff as separate controls. Missing information at one sampling position can reappear at another.

[Move the lamp](https://dlcksghl159.github.io/realism-lab/glaze/) over an illustrated tea caddy. In [the calibrated section](https://github.com/dlcksghl159/realism-lab/tree/main/studies/glaze/) the proposed fit reduced three-pixel mean error from 0.09465 to 0.00725. Reuse on a flush inlay reversed all 267 eligible nine-pixel contrasts. The separate point-light test uses a different coating model and different units. Check the actual game's shader, light and target display.

## Keep an authored shadow as the face turns

Hold one mark in face UV space. Sweep the light parameter monotonically and write down lit and dark states at that texel. A single advancing threshold can represent one change. A passing lock of hair followed by a cheek shadow may need **lit → dark → lit → dark**. More pixels alone will not add those transitions.

Ask the artist which marks must survive. Compare separate masks or ordered entry, exit and return thresholds. Check byte precision, interpolation across a seam and left/right mirroring on unseen directions. Measure feature misses and false marks separately from overall patch accuracy. Watch a real turn at play size. [Inspect a drawing that lost 78.57% of a passing detail](https://github.com/dlcksghl159/realism-lab/tree/main/studies/horizon/studios/).

**Two shadows, four swatches.** Ask for the color of the overlap as well as each shadow and the clear patch. Compare those four regions as the light changes. In a [moving illustration](https://github.com/dlcksghl159/realism-lab/tree/main/studies/painted-shadow/) two lights reduced average error over the figure by more than 90% while losing the one color reserved for the overlap.

Resolve the swatch per sample before averaging. If you keep separate masks, store their joint coverage too. For coverages `a` and `b`, the joint fraction `q` can range from `max(0, a+b−1)` to `min(a,b)`. Two masks covering half a pixel can meet edge to edge or cover the same half. Multiplying their averages paints a quarter in both cases. Test the start and end of that overlap after resizing and a half-pixel shift.
