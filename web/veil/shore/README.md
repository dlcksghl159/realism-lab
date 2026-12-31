# The morning connection

A side view of a passenger car leaving a fishing port. [side.mjs](side.mjs) draws one pose at a time on a dedicated 2D canvas. Its original artwork is generated locally. The renderer has no imports, network requests, clock or stored preferences.

```js
import { createShore } from './side.mjs'

canvas.width = 960
canvas.height = 540
const ride = createShore(canvas)
ride.draw()  // Show a still before starting the clock.
ride.draw({ distance: 4 / 60, mode: 'depth', posts: true, near: true })
```

Use signed metres. For a replay at 60 Hz, pass `distance = speed * frame / 60`. Keep the frame number fixed while switching treatments. Let the player opt into motion and pause on any frame.

### What moves

The car and the distant painting, including the broad water reflections, stay fixed. The moored ferry travels with its village. Each moving plane has the same 480 px focal length as the [strip study](../../../studies/veil/bands.md). A displacement of `d` metres moves the plane left by `480d/z` reference pixels, where `z` is axial depth in metres.

| Plane | Depth | Left per metre | Left per frame at 4 m/s and 60 Hz | Repeat |
| --- | ---: | ---: | ---: | ---: |
| Village, fishing boats and ferry | 16 m | 30 px | 2 px | 96 m |
| Quay, people and track | 8 m | 60 px | 4 px | 96 m |
| Grass, rocks, ropes and moorings | 4 m | 120 px | 8 px | 24 m |
| Persimmon markers | 4 m | 120 px | 8 px | 8 m |

Set `near: false` to omit the entire bank of grass, rocks, ropes and moorings. Set `posts: false` to hide the markers independently. Marker centres occur at `x = 841 + 960n − 120d` for integer `n`. At 4 m/s one passes every two seconds. The whole ride repeats after 24 seconds at this speed.

`ride.model.leftPx(d, z)` gives signed travel before wrapping. The renderer wraps at 96 m, rounds the phase to a micrometre and interpolates horizontally in steps of 1/256 px. It filters the finished 960 × 540 frame by area when shrinking and by pixel centres when enlarging. Native resolution skips this extra work. Keep a 16∶9 aspect ratio and reuse the same instance after resizing.

### What fog changes

`ride.model.transmission(mode, z)` accepts the three depths above. Clear keeps all surface light. Depth uses `exp(−0.08z)`. Uniform uses the RMS of the three depth values, about 0.542412655. Permuted swaps the 4 and 16 m transmissions and keeps the 8 m value.

The renderer decodes each painted colour and the mist colour (134, 158, 165) from sRGB. It mixes them in linear light with the chosen transmission and encodes back to sRGB. Only then does it premultiply by coverage, interpolate and composite the layers. Clear player pixels stay clear in every treatment.

This is an illustration with unequal areas, overlap and different textures. The strip study’s contrast and histogram matches do not carry over. Pixel movement alone cannot establish perceived speed or readability.

### Replay checks

From the repository root, run `node web/veil/shore/check.mjs chrome --time` with Node, Playwright and a local Chrome installation. Substitute `firefox` or `webkit` for an installed Playwright browser.

[check.mjs](check.mjs) compares integer and fractional motion in six painted areas, checks the study’s fog values and tests a partly covered marker edge. It also checks the two foreground switches, fixed pixels, signed loops and resizing. Exact comparisons are within a browser run. Canvas rasterisation can differ across engines. The optional timing pass measures warm draw calls and one final readback. Display timing depends on the host.
