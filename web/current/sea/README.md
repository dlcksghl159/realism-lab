# The tide staff

Compare two passes at **6 seconds**. The eye crosses the same point at every speed. Pause there, turn off the fine ripples and look at the waterline on the gauge. Step either way in time to see what changes as the eye travels.

```js
import { createSea, surface } from "./sea.mjs"

const view = createSea(canvas)
const pose = { width: 960, height: 540, time: 6, speed: 7, short: 1, blur: 0, detail: true }
const shot = view.draw(pose)
const water = surface(-12.5, pose)
const point = shot.project(-12.5, water.height, 32)
// Draw another pose whenever the clock, size or controls change.
view.dispose()
```

Use a fresh canvas and create the renderer once. The caller owns the clock, input, CSS size and backing resolution. Width and height are positive integer pixels. The composition favours a landscape frame near 16 by 9.

## Water and camera

- The [study's two cosines](../../../studies/swell/before.md) have wavelengths of 128 and 16 m, amplitudes of 1 and 0.5 m and zero initial phases. The long wave travels right. `short` is +1 for right and −1 for left. Speed magnitudes follow `√(9.81 λ / 2π)`.
- `blur` is Gaussian standard deviation in metres. Use 0, 2 or 12. Each amplitude is multiplied by `exp(−½ (2π σ / λ)²)` before drawing.
- `surface(x, pose)` and `shot.sample(x)` give `height` in metres, `slope` and `rate` in m/s at a fixed world x. A section moving at U m/s sees the time derivative `rate + U × slope`.
- Time runs from 0 to 12 s. Camera speed ranges from 0 to 9 m/s. The default `cameraX` is `speed × (time − 6)`. Supply it explicitly to hold the camera in place. Defaults are 0 s, 0 m/s, and the other values in the example.
- World x points right, y up and z into the scene. The eye is 7.2 m high. Its pitch is fixed.

## Landmarks

`shot.project(x,y,z)` returns `x` and `y` in backing pixels from the top left, along with `world`, `depth` and `visible`. Visibility checks framing only. Opaque objects can hide a point. `shot.horizon` is a pixel row and `shot.light` locates the distant lighthouse lamp.

`shot.spar` is the first of `shot.posts`. Each point gives the water height at a post centre. Its `top`, `lamp` and `gauge` are projected points. `water` gives the centre sample. At 6 s in the example, the 3D gauge touches the water near (244, 353). The centre projects near (244, 347). The gauge stands closer to the eye.

## Drawing choices

`view.kind` and `shot.kind` identify the renderer. WebGL 2 uses a world-fixed mesh with 25 cm spacing within 128 m of x = 0. The two waves are constant along z. The stations have solid geometry. The sky and cliffs are separate painted layers. Shading filters distant slopes and softens the reflected railings. The mirror uses a plane through each post. `detail: false` removes cosmetic ripples and contact foam. Use the analytic samples for measurements. This idealised game scene is unsuitable for marine prediction.

A browser reporting a major performance caveat or lacking WebGL 2 gets the `section` renderer. Its painted bands follow the same samples at discrete depths. The bright edge marks z = 32 m. Here the gauge lies in the centre section. Pass `{ fallback: true }` to force it or `{ software: true }` to try software WebGL. The latter can run slowly.

## Offline checks

From this directory, use Node with esbuild, Playwright, local Chrome and the locally installed Playwright Chromium. The test bundles in memory. The renderer has no runtime dependencies or network requests.

```sh
node check.mjs --restore --sparkle
node check.mjs --software --restore
node check.mjs --section-only
```

The checks cover 216 numerical cases, landmark colours, surface contact, speed, direction, seeking and resizing. Replay requires equal WebGL pixels. Canvas 2D and the optional forced context restoration allow one channel unit for raster rounding.

`--sparkle` reports crop, speed, detail, count, denominator and peak change. At 960 by 540, it counts green-channel jumps of at least 64 across 11 adjacent pairs at 60 Hz around 6 s. The sun crop starts at (420, 220) and spans 237 by 300. The station reflection crop starts at (165, 366) and spans 215 by 174. Both include real motion and depend on the device. These checks cannot establish what a player sees.
