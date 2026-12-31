# First light on the trestle

A repeatable forward ride through a painted salt marsh. [road.mjs](road.mjs) draws into a dedicated 2D canvas. It has no imports, network access, timer or stored preferences.

```js
import { createHarbor } from './road.mjs'

canvas.width = 960
canvas.height = 540
const ride = createHarbor(canvas)
ride.draw()  // Warm the textures and show the initial still.
ride.draw({ distance: 4 * 1 / 60, mode: 'depth', posts: true, near: true })
```

Give the canvas a 16∶9 backing store. Try 640 × 360 for a cheaper pass. Reuse the instance after resizing. For repeatable pixel checks, let `createHarbor` obtain the first context or request a 2D context with `{willReadFrequently: true}`. Repeated reads can otherwise switch the browser’s raster path and change edge rounding.

The caller supplies signed metres, so a replay can use `speed * frame / fps` and a paused view can reuse the last distance. Start with a still and let the player opt into motion. At high speeds or low frame rates, repeating ties can appear to reverse.

### What moves

The level camera looks along +Z with +Y up. Its eye is 1.6 m above the deck. At 960 × 540, focal length is 480 px and the horizon is at row 232. For axial depth `z = Z − distance > 0`, the projection is

```
u = 480 + 480 X / z
v = 232 + 480 (1.6 − Y) / z
```

A point at (1, 0, 4) moves from (600, 424) to (640, 488) after one metre. The same move from (1, 0, 8) shifts only 8.57 px right and 13.71 px down. `ride.model.project(X, Y, z)` returns reference pixels. Scale each coordinate by the actual canvas size divided by the corresponding reference size.

- The deck intersects a ray through each pixel centre. A 6 m texture carries ties spaced 0.75 m apart. Filtering varies independently along and across the track. The rails have a fixed extruded profile.
- `posts` controls paired markers and their shadows. Their centres sit at X = ±1.79 m, Z = 3.5 + 8n m. Their weathering repeats after twelve pairs.
- `near: false` omits moving water glints and upright reed planes. It also replaces the deck paint inside 8 m with its approximate along-track mean. A cubic smoothstep restores full texture by 16 m. Rails and posts keep their geometry. This changes several cues together.
- Signed distance wraps at 96 m, rounded to a micrometre. To ease distant objects into view, all modes use a coverage factor of `smoothstep(clamp((144 − z) / 48, 0, 1))`, with `smoothstep(t) = t²(3 − 2t)`. It applies per deck row and per brush mark at the object’s anchor depth. Near objects leave through the frame edges.

### What fog changes

Only the trestle, markers and their shadows receive the selected treatment. The sky, distant coast, boats and broad water reflections are a stationary painting. Nearby water details have their own fixed attenuation.

| Mode | Fraction of surface light retained |
| --- | --- |
| `clear` | 1 |
| `depth` | exp(−0.08 z) |
| `uniform` | 0.542412655, the RMS of depth transmission at 4, 8 and 16 m |
| `permuted` | exp(−0.08 × 64 / z), using z in metres |

The reciprocal mapping takes 4, 8 and 16 m to 16, 8 and 4 m. It extends the [strip study](../../../studies/veil/bands.md) continuously. Perspective, occlusion and coloured surfaces change the histogram and overall contrast here. This example makes no prediction about perceived speed.

Transmission is rounded to the nearest 1/255. Decode filtered sRGB paint and mist (134, 158, 165) to linear light, interpolate each channel, then encode back to sRGB. Rail facets use midpoint depth and marker fronts use face depth. Marker sides, crowns and shadows use the marker centre. Texture filtering and edge coverage operate on encoded colours.

### Replay checks

With Node, Playwright and a local Chrome installation, run `node web/veil/harbor/check.mjs chrome --time` from the repository root. Substitute `firefox` or `webkit` for an installed Playwright browser. The optional timing pass measures warm drawing calls and a single final readback. Display timing depends on the host.

[check.mjs](check.mjs) tests signed loops, resizing, visibility boundaries, fog colour, projected markers, ties and gaps. It compares pixels within one browser run. Canvas rasterisation can differ between engines.
