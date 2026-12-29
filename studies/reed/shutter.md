# Which picture did I take?

[Play Reedlight](https://dlcksghl159.github.io/realism-lab/reed/) · [Test plan](plan.md#which-image-did-i-take) · [Shot pairs](shutter.csv) · [Capture timings](paired.csv) · [Field guide](../../skills/realism-lab/references/shutter.md)

Press **P** to freeze, turn on the grid with **G** and try a photograph with **Space**. Open the journal with **J**. The file should show the same view of the bird without the framing marks. To catch the return, track Touchdown, freeze, press **T** and step forward five times with **.**. Watch where the feet meet the wood.

The camera keeps the last completed application draw. That is the moment whose pixels, dimensions, pose and subject matter we can test. A browser may composite or display a frame later. This study does not measure when a person saw it.

## A blink is enough

We copied a reference frame A. In the same browser task we issued a change and a shutter command, then drew frame B. We tried both orders of the commands. Neither allowed a new draw between the change and release. We took a second photograph after B, decoded both PNGs and compared their dimensions and RGBA samples with the two references. The grid was on throughout.

| Change before the next draw | What A recorded | What B recorded |
| --- | --- | --- |
| Seek from 1.220 s to 1.740 s | Portrait | Mid-blink |
| Seek from 7.580 s to 9.741 s | In flight | Touchdown |
| Zoom out from first contact to 53 mm | Touchdown | Distant landing |
| Turn away from a rising bird | Waterline | Out of frame |
| Swap the width and height of the view | Portrait | Portrait in a different crop |

Across nine cases, two event orders and three buffer sizes, **all 108 PNGs matched** their own frame pixel for pixel in Chromium. The buffers were 640 × 360, 1,440 × 900 and 390 × 844. A and B differed in all 54 pairs. Choosing the next draw would have changed the feedback in **42** pairs. These are deliberately difficult fixtures selected during development. The counts do not estimate how frequently an error occurs in play. The full set also passed in Firefox 146.0.1 using a [bitmap worker](firefox.csv) and WebKit 26.0 using [direct PNG export](webkit.csv). Each engine is compared with its own rendered reference.

[The test](shutter.mjs) also constructed a second instance of the rig in Node, evaluated the recorded pose and projected both eyes and both outer primary tips with scalar camera math. All 432 locations agreed within 0.001 pixel with the centers used by the browser. The rig and marker definitions are shared. This checks projection and frame identity, with no claim of anatomical accuracy.

## Why five steps missed touchdown

In [a real control sequence](../../tests/reed-input.mjs), tracking Touchdown and jumping to the approach starts at 9.690 s. Five additions of 0.01 returned 9.739999999999998. The display said 9.740, the same as a direct seek. The flight ended at the boundary, so only the direct seek registered contact. All three browser engines reproduced the split. A frozen cursor now adds 10 integer milliseconds, wraps in 11,200 ms and converts the result once. Live playback keeps its own clock.

## What was actually visible?

A single-sample part pass repeats depth, pose, water coverage and feather cutouts. Red carries the part ID. Green carries the blurred opacity of nearby reeds. The [disk sampler](../../skills/realism-lab/scripts/shutter.mjs) counts matching pixel centers and sums their remaining transmission. Divide by the number of in-bounds centers in the disk for the reported fraction. We check the crop separately.

| Eye measurement | 640 × 360 | 1,440 × 900 | 390 × 844 |
| --- | ---: | ---: | ---: |
| Match count in the portrait | 80 | 493 | 93 |
| Fraction in the portrait | 0.964 | 0.954 | 0.949 |
| Matches in a blink | 0 | 0 | 0 |
| Matches below water | 0 | 0 | 0 |
| Fraction on emerging at 7.927 s | 0.385 | 0.352 | 0.312 |

Even underwater both projected eyes were inside the picture. Water still wrote depth. A hidden eye and an eye outside the crop are different failures with different hints. The [rules](../../web/reed/requests.mjs) require eye coverage and task-specific landmarks. The landing also needs a wing that is still extended. An earlier version accepted a standing portrait near the end of the landing animation.

We omit individual transparent drops from the ID pass. Blurred edges, multisample color, contrast, small-scale filtering and human recognition can all disagree with an ID disk. The threshold is a design choice for this camera. Try smaller subjects and a different background before adopting it.

## Find the stall

Moving PNG work off the main thread exposed a second wait. At 1080p the worker bitmap path submitted the color copy in a median 0.1 ms. An immediate ID read then took **30.6 ms**, including waiting for preceding GPU work. Deferring that read shortened the handler. There was still work left to do.

We tested four ways to capture the same color image, each with two ways of reading the ID buffer. The table gives **median synchronous handler time** in milliseconds. Each cell contains 40 warm observations. Each pair reads *immediate → deferred*.

| Color path | 640 × 360 | 1,440 × 900 | 1,920 × 1,080 |
| --- | ---: | ---: | ---: |
| Intermediate 2D canvas and PNG | 6.4 → 5.0 | 18.3 → 14.5 | 37.2 → 30.3 |
| Direct PNG | 5.9 → 4.5 | 21.0 → 12.8 | 32.0 → 32.0 |
| Bitmap to a worker | 5.1 → 0.2 | 17.3 → 0.3 | 31.0 → 0.3 |
| Pack buffer to a worker | 5.5 → 0.2 | 16.5 → 0.2 | 32.1 → 0.2 |

A small handler time does **not** mean a file arrived that quickly. At 1080p, the bitmap and deferred ID path took a median 0.9 ms to fetch the ID bytes later. It took 89.7 ms from release to encoded PNG and 107.8 ms to observe the journal transaction complete. The respective 95th percentiles were 1.2, 112.2 and 126.9 ms. Both paths used frame polling for the transaction. A completed transaction is distinct from physical disk durability.

In the bitmap pairs, deferring the ID read reduced the synchronous time in all 40 pairs at each resolution. The journal finished sooner in 19, 21 and 30 of the corresponding pairs. The median of the 40 paired savings at 1080p was 5.9 ms for the journal. Subtracting the medians across the two groups gives 0.8 ms instead. The pairing matters because images take different amounts of time to compress.

We ship bitmap transfer when the worker supports it and a direct PNG path otherwise. The pack path also did well. It required an extra CPU read, a row reversal and explicit buffer and fence lifetime management. The bitmap path keeps the implementation shorter. A direct PNG request can still block, particularly for a large view.

## What we measured

- We tried separate runs first, then balanced all eight conditions in [one page per resolution](latency.mjs). Each uses a cold start followed by the rest of eight practice blocks and 40 measured blocks. In each block all eight variants see the same simulated time. We rotate the order `0 1 7 2 6 3 5 4` through eight offsets. Every variant occupies each slot five times in the measured blocks. Each ordered pair occurs as neighbors five times within those blocks.
- We kept the same browser, renderer, subject, ID rules, journal and storage. The [timing harness](capture.mjs) swaps the color request on the live game canvas and observes readbacks. Each shot follows three 16 ms simulation steps. The game stops advancing while the harness waits for that file and compares it to the reference. The continuously changing case is covered by the frame changes in the A/B test. Every one of the 1,152 decoded images matched, including 192 practice shots.
- These are isolated shutter requests on Windows, Chromium 145.0.7632.6, ANGLE D3D11 on one RTX 4060. The first call through the 2D canvas path took 46.0, 35.7 and 28.9 ms in the three pages. The worker was ready before the study. Shader compilation and caches can differ across pages. The first position always used the same method, so these samples cannot rank cold starts.
- The [readout](readout.py) uses nearest ranks, including observation 20 of 40 for the median and 38 of 40 for p95. The browser clock here resolves 0.1 ms. Zeros can mean less than one clock tick. The results cover one run and do not predict phone performance, display latency, input latency or a sustained burst rate.

## Keep the journal in order

Color and ID requests start in the release task. The [sensor](../../web/reed/sensor.mjs) retains the pose and lens for the read. The [game](../../web/reed/game.js) bounds outstanding shots and commits in release order. The [journal](../../web/reed/journal.mjs) retains one latest photograph and the first match for each assignment.

[Browser tests](../../tests/reed.mjs) held four PNGs and delivered them in reverse. The first portrait and the later one survived as distinct entries after reload. We also denied persistent storage, verified the in-memory download, canceled a deletion and completed a second one. WebKit on this test machine rejected a Blob write to IndexedDB. Storing the PNG bytes and rebuilding the Blob on load worked there. The three engines exercised here are the Playwright builds for Windows.

See [canvas serialization](https://html.spec.whatwg.org/multipage/canvas.html#dom-canvas-toblob-dev), [bitmap creation](https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap), [worker encoding](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas/convertToBlob), [WebGL readback guidance](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices#use_non-blocking_async_data_readback) and [Three.js readback](https://threejs.org/docs/pages/WebGLRenderer.html#readRenderTargetPixelsAsync).

## Reproduce

Install the repository's test dependencies and a Playwright Chromium build. Serve `docs` on port 4178 or set `LAB_URL` to the site root with a trailing slash. Add `--d3d11` to the two study commands on a compatible Windows machine to request the backend used here. Timing software rendering produces very different results. Use `--quick` on either command for a smoke run. The independent readout expects full logs.

```sh
node web/build-reed.mjs --check
node tests/shutter.mjs
node tests/reed.mjs
node studies/reed/shutter.mjs photos.csv
node studies/reed/latency.mjs times.csv
python -S studies/reed/readout.py --photos photos.csv --timings times.csv
```
