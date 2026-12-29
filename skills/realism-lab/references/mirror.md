# A flat reflection that stays attached

Use a second view for a mirror, a narrow canal or a wet patch whose reflected content matters in motion. A sky term, a local probe or an authored highlight may be sufficient for small background shapes. Put an asymmetric moving object near the plane before comparing them.

## Make a control

Render a flat surface with a two-colour post crossing it. Give the top, submerged part and unrelated objects separate IDs. With the eye above water, the reflection should contain only the top. Walk toward an edge, tilt the camera, change the lens, roll it and cross the near plane with one corner. Repeat with a side offset or an orthographic view if the game uses one. Save the plain surface, full capture and final treatment at the **same pose**. The [water checklist](environment.md#a-lake-or-a-planar-mirror) covers underpasses, filtering and the waterline.

## Assemble the reflected camera

[mirror.mjs](../scripts/mirror.mjs) uses column vectors, column-major arrays, a rigid camera-to-world pose, a finite far distance and the ordinary OpenGL depth range `−w ≤ z ≤ w`. Check your engine's clip coordinates, reversed Z, camera forward and render-target Y first. For other conventions, prefer the engine’s plane and clipping utilities. A direct copy of the depth row can remove the wrong half of the world.

1. Write the plane as `dot(n, world) + d = 0` with the kept side positive. A level pool at `y = h` has coefficients `[0, 1, 0, -h]`. A reflection subtracts twice the signed distance along the unit normal from the eye. Reflect direction vectors without translation. `mirrorPose` also flips local right to restore the original handedness. Leave winding intact with this convention. If you keep the reflected basis left-handed, inspect the front-face state.
2. Start from the main projection. For an asymmetric lens using this right flip, negate the horizontal centre term, element 8 for a conventional perspective projection or 12 for an orthographic one. Include any subpixel lens shift. Project surface points using the **reflected** view and projection. A second horizontal flip in the material can undo the first correction.
3. Before replacing the near plane, pass a convex world-space boundary in winding order to `visibleRect`. Pad it for waves, distortion, lens movement and a filter footprint. A null result skips the capture. Clip edges before dividing by w, including when every original corner is outside. For a curved channel, bound multiple segments or use a larger convex envelope.
4. For a crop, round its pixel edges outward on the full capture grid. Convert them back to NDC and call `crop`. Invert **that** projection. Use `inView` to express the same world plane in camera space and `oblique` to replace the near boundary. A null result skips this view. Update the inverse projection for any later reconstruction pass. Check the far boundary and precision at grazing angles.
5. Use a distinct target, exclude the water and any recursive readers, set the viewport and scissor, then restore state even if a draw fails. A small viewport in a fixed target needs UV scaling and edge clamping. Fade into a fallback before reading unrendered texels. Reuse the scene lighting only once. Keep UI out of the reflected view.

```js
import { mirrorPose, inView, visibleRect, oblique, crop } from './scripts/mirror.mjs'

const eye = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]
const surface = [0,1,0,1]
const reflected = mirrorPose(eye, surface)
console.assert(reflected[13] === -2 && inView(reflected, surface)[3] === -1)

// Separate calibration view. Orthographic camera at the origin looking down −Z.
const proj = [1,0,0,0, 0,1,0,0, 0,0,-.2,0, 0,0,-1.2,1]
const inv = [1,0,0,0, 0,1,0,0, 0,0,-5,0, 0,0,-6,1]
const next = oblique(proj, inv, [0,0,-1,-2])
console.assert(Math.abs(-2 * next[10] + next[14] + 1) < 1e-9)
const rim = [[-.5,-1,-2],[.5,-1,-2],[.5,1,-2],[-.5,1,-2]]
const rect = visibleRect(proj, rim)
console.assert(crop(proj, rect)[0] === 2)
```

## Diagnose cost and drift

- **A mirror that swims.** Compare full and cropped captures before distortion. Match texel centres by rounding outwards. Check that the camera-to-texture transform and any view offsets come from this frame. At a cut clear old data.
- **A border that smears.** Look at the valid footprint with no filtering. Clamp to the last valid texel centre, fade by the original screen limits and protect the smaller viewport separately.
- **Few pixels, many triangles.** Check the submitted scene as well as the image. A long rail bed or one instance batch spanning a forest can survive a tiny frustum. Try broad strips with bounds covering complete triangles and per-instance bounds that include wind. Compare with the same uncut view. Measure the CPU and upload cost too.
- **A wake that follows the camera.** Advect colour detail in world coordinates. Keep a wake attached to a source in the world or to the moving hull. Check the sign of flow against a wheel or a drifting object. Inspect broken foam, reflections and bank colour separately.

The [railway study](https://github.com/dlcksghl159/realism-lab/blob/main/studies/line/reflection.md) includes geometry and actual image differences. The projection follows [Lengyel's analysis](https://terathon.com/lengyel/Lengyel-Oblique.pdf) and the [orthographic discussion by Pranckevičius](https://aras-p.info/texts/obliqueortho.html). For engine-specific choices see [Unreal's cost examples](https://dev.epicgames.com/documentation/unreal-engine/planar-reflections?application_version=4.27) and [Unity's planar probe](https://docs.unity3d.com/cn/Packages/com.unity.render-pipelines.high-definition%4010.4/manual/Planar-Reflection-Probe.html). Check the version used by your project.
