# Turn the bird

[**Open the model**](https://dlcksghl159.github.io/realism-lab/reed/model.html) · [한국어](https://dlcksghl159.github.io/realism-lab/reed/model.ko.html) · [GLB · 16.3 MB](https://dlcksghl159.github.io/realism-lab/reed/kingfisher.glb) · [Watch the Blender shot](https://dlcksghl159.github.io/realism-lab/reed/return.mp4) · [Compare the Godot import](godot.md)

| [![On the lower wing, the outer feathers are grey](../../../docs/reed/stills/wing-before.webp)](../../../docs/reed/stills/wing-before.webp) | [![The same tips turn dark blue](../../../docs/reed/stills/wing-after.webp)](../../../docs/reed/stills/wing-after.webp) |
| :---: | :---: |
| Hold the original wing normals | Let the normals move with the wing |

Open the light study under the five poses. Choose **Try this pose in 3D** and toggle **Freeze wing normals**. Look down at the lower wing. Switch to **Normals** and compare again. Each color represents the direction used for lighting at that spot. The positions, camera, textures and sun stay fixed.

The camera is at frame **1113**, 9.275 seconds into the clip. I picked it after looking at 13 poses to find a clear example. Freezing the lighting directions is a deliberate error for teaching. The [measured Blender import](studio.md) has its own error pattern.

## Did the wing actually get there?

The [first comparison](#turn-the-bird) holds the wing normals at their local base directions as the mesh deforms. We also ran this switch on a clock chosen for the [earlier import study](README.md). Each row for one wing covers 2,995 vertices at 227 distinct times. Compare the actual values going into lighting with the original actor at those times.

| WebGL vertex result | Largest position error | Normal error, 95th percentile | Directions off by over 90° |
| :--- | ---: | ---: | ---: |
| Left, frozen | 0.212 mm | 63.81° | 16,982 |
| Left, animated | 0.212 mm | 0.40° | 0 |
| Right, frozen | 0.224 mm | 64.59° | 17,288 |
| Right, animated | 0.224 mm | 0.40° | 0 |

Freezing changed **zero** position components in the readback. The angle describes a vertex direction. Both hidden vertices and large visible feathers count. A few very sharp turns can fall between these observations. Check [the denser audit](studio.md) too.

[180 measurement rows](web-readers.csv) · [Repeat seeks](web-reverse.csv) · [Probe](probe.mjs) · [Rebuild](run.md#check-the-web-download)

- We loaded the same 16,288,124-byte download with Three.js r180 in Playwright Chromium 145, Firefox 146 and WebKit 26 on one Windows machine. All three returned identical binary snapshots for a given method here. They share a platform and can share drivers.
- `cpu` uses `getVertexPosition` and sums normal deltas in JavaScript. `gpu` uses the [viewer vertex shader](../../../web/reed/mount.vert.glsl). `fixed` runs the same shader with frozen wing normals. Each uses the viewer's loader, mixer and world transforms. The header for eye and bill always uses the CPU head matrix.
- For the shader runs, draw one point per vertex. Replace the last projection with a unique pixel address. Write world position and direction to two 32-bit float targets with a coverage bit in alpha. Read both back. Reject missing points, GL errors and non-finite values. This measures the WebGL path before triangle interpolation, texture sampling, shadows or lens blur. It also works with a software WebGL implementation.
- For each of 245 times plus 11 repeat seeks we captured **12,826 vertices** across five moving parts. The repeated samples agreed exactly within each run. To isolate the reader, compare `ref=file` against the independent [Python GLB reader](read_glb.py). The largest left wing position difference in the animated shader was 0.00014 mm. The larger numbers in the table use `ref=source` and include the original animation fit and export timing.

## Controls

- Drag the bird, tap the four arrows or focus the scene and press the arrow keys. Use the circular arrow or R to reset the camera without changing the time.
- Zoom with the plus and minus buttons or keys. Pinch or use the wheel over a focused view. In the small inline view, a vertical swipe can scroll the page. Expand it for free rotation.
- Press Space with the scene focused. Choose 1×, ½×, ¼× or ⅛×. Pause near the lift. The two step buttons or the comma and period keys move one frame on the **120 Hz** study clock. A slow display can skip poses in real time.
- The pale part of the timeline covers release through contact. Use any of the five views to move to an exact frame. Eye is intentionally close. Reset before following the whole flight. Escape leaves the expanded view.
- Switch languages in place. The geometry, time, camera, selected surface, speed and normal switch survive. In a browser that reports a preference for reduced data the model waits for a click. Open a still or the film without a WebGL context.

The [arrow and zoom buttons](../../../web/reed/model.html) give people a way to explore without a drag or a two-finger gesture. Compare [W3C guidance on dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements), the [media seek slider example](https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-seek/) and [browser touch behavior](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action). These design checks do not establish accessibility conformance.

## What the file contains

The viewer reads [the actual download](../../../docs/reed/kingfisher.glb), including three packed images and one 11.2 second animation. The file uses the [Solo fit](README.md) and [a tinted wing tile](coverts.md). [The reader](../../../web/reed/mount.mjs) samples all 14 animation tracks and scales the scene into the game's millimeters. The GLSL material uses animated position and normal targets, a small following shadow map and a moving reflection on the iris. Display color enters [the lens pass](../../../web/reed/mount-lens.glsl) from the game shaders. Check the [Three.js color pipeline](https://threejs.org/manual/pages/color-management.html) before combining these with your own output pass.

The viewer adds a willow, light and a soft [empty studio background](bank.py) with a small shift behind the bird. It is a turntable. The [wetland](../) has its own water and camera. The [Blender take](take.md) adds moving cameras, close-up materials and extra geometry. The three images can differ even when the motion is right.

## What was tested

The browser said that drawing succeeded even when only the reeds were on screen. In Windows WebKit, resizing the drawing buffer could produce valid pixel reads but a blank layer on the page. The viewer keeps a bounded presentation buffer, requests preservation of its contents, resizes the intermediate image and adjusts the projection for the new aspect ratio. If a window grows far past its starting resolution, reload at the larger size for a sharper image.

[The browser test](../../../tests/reed-model.mjs) samples the **composited screenshot**, including after entering and leaving the expanded view. It counts warm and blue pixels as a crude blank-screen check. It also checks the motion, controls and file requests. This cannot rate art quality or prove a pose is correct.

| Local Playwright check on Windows | Chromium | Firefox | WebKit |
|---|---:|---:|---:|
| Static editions with JavaScript off | 9 | 9 | 9 |
| Locales × viewport sizes | 9 × 15 | 9 × 15 | 9 × 15 |
| Model requests through a full language cycle | 1 | 1 | 1 |
| Model requests before opt-in with simulated Save-Data | 0 | 0 | 0 |
| Touch screen simulation, portrait → landscape | pass | pass | pass |
| Failed download → select landing → switch language → retry | pass | pass | pass |

These are desktop engines, simulated input and individual layouts. Real device performance, translation review by native speakers and user studies are still open.

### Rebuild and test

From the root after `npm ci`, use a server pointing to `docs`. The tests use `http://127.0.0.1:4178/` unless `LAB_URL` is set. Install the corresponding Playwright browsers. Run the server in a separate terminal.

```sh
python -m http.server 4178 --bind 127.0.0.1 --directory docs
```

```sh
node web/build-reed.mjs
npm run test:model
LAB_ENGINE=firefox npm run test:model
LAB_ENGINE=webkit npm run test:model
```

The [print step](../../../web/reed/press.mjs) uses [the same set of languages as the captioned film](../film/editions.md). Update [the viewer strings](../../../web/reed/words/view.json) alongside the film strings. Rebuild the regional fonts with [reading_type.py](../../../tools/reading_type.py) after changing East Asian text. Use `--fetch` once to obtain the pinned OTF files. The [font license](../../../docs/fonts/reed-license.txt) and original [Noto CJK repository](https://github.com/notofonts/noto-cjk) cover these renamed subsets.
