# The shadow belonged to a different frame

[Viewer](https://dlcksghl159.github.io/realism-lab/studio/) · [Reproduction](skin-light.mjs) · [Recorded pixels](skin-light.json) · [Asset test](skin.md)

| Previous pose in the height pass | Updated pose in both passes |
| --- | --- |
| ![A pair of black marks remains to the left of Ember after seeking.](../../docs/court/frames/late.png) | ![The floor is clear to the left. Contact shading lies under the feet.](../../docs/court/frames/ready.png) |

Both captures are tick 183 after jumping from 527. The projected shadow at the feet, the contact shade and the armour are rendered separately. Notice the two dark patches on the left. The mesh had already moved. Rendering the same still a second time made the problem disappear.

## Separate the evidence

These are actual WebGL captures from Chromium 145.0.7632.6, ANGLE D3D11 on an RTX 4060, 782 × 440. A [fixed rig](../../web/court/booth.js) lights the unchanged GLB. No temporal filter, camera easing or random motion. Seek to 0, 183, 183, 527, 183, 0, 0, 527 and 527. Compare every repeat to its first occurrence. Then repeat with 19 different times, including subframes, in reverse and permuted order. Read RGB on the same drawing call.

| Configuration | Changed repeats in the short test | In the second test |
| --- | ---: | ---: |
| Start with a height pass | 5 / 6 | 37 / 38 |
| Disable directional shadow maps | 0 / 6 | 0 / 38 |
| Skip the height pass | 0 / 6 | 0 / 38 |
| Refresh skin matrices before both passes | 0 / 6 | 0 / 38 |

A change requires at least one pixel with a channel difference greater than 4 on a 0–255 scale. On the short route as many as 27,921 pixels exceeded this threshold in one repeat. The corrected run was also exact at a threshold of zero. The remaining late repeat on the second test had a maximum change of one code value. No cross-GPU image equality claim follows.

## Follow the first draw

The [height pass](../../web/court/foothold.js) uses an orthographic camera under a flat floor. The nearest opaque surface above each texel wins. Encode three exponential height falloffs. Average the resulting visibility over three scales and fade the finite region. This is an approximation to near-ground contact darkening. It does not handle cutouts, uneven terrain, soft surfaces or objects below the floor. The regular shadow map still supplies direction. See the [Three.js contact example](https://github.com/mrdoob/three.js/blob/r180/examples/webgl_shadow_contact.html) for the basic idea of rendering into a floor texture.

The order matters on the pinned Three.js r180 path. [WebGLObjects](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLObjects.js) tags a skeleton with the render frame when uploading its matrices. [WebGLRenderer](https://github.com/mrdoob/three.js/blob/r180/src/renderers/WebGLRenderer.js) increments the frame counter after projecting the visible objects and before drawing shadows. [WebGLShadowMap](https://github.com/mrdoob/three.js/blob/r180/src/renderers/webgl/WebGLShadowMap.js) can update the same objects again. The following height pass runs with shadows disabled. Its projection can encounter the frame tag from the prior shadow draw.

After advancing the animation, update the model's world matrices and each distinct skeleton palette before the first dependent pass. Then draw the height texture and the lit scene. Other engines may schedule their update differently. Check the first frame after a time jump, respawn, animation switch or pause, with each pass enabled in isolation. Compare A → B → A against a fresh A before adding a warm-up draw. The latter can hide the failure and adds work.

Use `node studies/court/skin-light.mjs` after [building the models](skin-surface.md#reproduce). The test's `unlit` flag only disables directional shadows. Material and light evaluation remain on. The record contains the sequence index, tick, number of pixels with any difference, count over four and peak channel difference. See also the [portable temporal guide](../../skills/realism-lab/references/temporal.md).
