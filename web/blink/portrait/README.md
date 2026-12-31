# Blink portrait player

Bundle [index.mjs](index.mjs) with the UI. It owns no controls, clocks or canvases. Its one import of generated art contains lossless 96 px pictures and the 288 px renderer. Both use the [published study](../../../studies/blink/).

```js
import { createPortrait } from './portrait/index.mjs'

const portrait = await createPortrait()
const view = { art: 'paint', sign: -1, pose: 2, aim: 'R', mode: 'G1', size: 96 }
const { x, y } = portrait.focus(view)
ctx.putImageData(portrait.frame(view), 0, 0)
const rgb = portrait.sample(view, x, y)
```

| Field | Default | Values |
| --- | --- | --- |
| art | paint | `paint` or `round` |
| sign | 1 | 1 for the first turn, −1 for the reverse |
| pose | 0 | Integer 0–12. The lids close on 4 and 5. |
| aim | R | `L` or `R` changes the test eye only |
| mode | target | `ordinary` opaque, `D1` duplicate, `G1` group, `D2` and `G2` at 2×, `target` reference, `alarm` deliberate leak on closed eyes |
| size | 96 | 96 or 288 native pixels square |

Set the canvas width and height to `view.size`. Each `frame` gives fresh opaque ImageData. The full portrait surrounds the exact comparison crop. The deliberate alarm uses the target until a closed pose. `focus` suggests an integer pixel on the overlap before or after loading. `sample` returns RGB bytes or null outside the board. For a lens, floor the pointer position in source pixels. Draw with smoothing off.

All 96 px frames are ready at startup. For 288, check `ready(view)` or await `prepare(view, { signal })` before calling `frame` or `sample`. The optional AbortSignal cancels that wait. Recheck the selected pose when preparation finishes. Each prepared pose includes every aim and mode. The player caches 16 large poses and uses up to four local blob workers, with a time-sliced fallback. Call `release()` on teardown.

## Replay

Run from the repository root with Node, esbuild and Playwright. The second command includes every large pose. Omit `--all` for five large examples. The checks compare actual file-origin canvas pixels to fresh renders.

```sh
node web/blink/portrait/bake.mjs
node web/blink/portrait/check.mjs --all chromium firefox webkit
```

In the full Windows run, each of Chromium 145, Firefox 146 and WebKit 26 matched all 1,456 frames. The player alone bundled to 555,337 bytes. Opening took 164–407 ms, creating a 96 px ImageData averaged under 0.1 ms, and uncached 288 px poses took 217–589 ms. These local timings exclude UI and display.

Only `bake.mjs --record` replaces [data.mjs](data.mjs). It validates source hashes and checks a lossless round trip. The production bundle needs no runtime dependencies, requests or storage.
