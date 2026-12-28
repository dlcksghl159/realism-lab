# A twelve-tick jump before the first turn

[Play the tested route](https://dlcksghl159.github.io/realism-lab/moon/?drop=90) · [Plan](start-plan.md) · [Capture](start.mjs) · [Archive](start-runs.json.gz) · [Rescore](start_score.py) · [Results](start.json)

The [long-run test](pace.md) found a timestamp that included most of the load. The game capped the apparent gap at 100 ms. At 120 ticks per second that still spent twelve ticks at once. For a game where moving a [bell by one tick](timing.md) can decide the outcome, the count matters.

## Make two independent changes

**Clock.** A browser may call the game long after the [animation timestamp](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) was issued. Start a new clock no earlier than the actual first update. Take the later of that stamp and a fresh [monotonic reading](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now). Keep the previous effective stamp as a lower bound until the timeline catches up. Clear that history on interruption. See [frameStamp](../../skills/realism-lab/scripts/frame.mjs) and its [caller](../../web/moon/player.js). This policy targets a local simulation. An external playback clock or a server can require resynchronization instead.

**Preparation.** The first draw used to discover all the materials when the game needed them. After the scene loads, bind the usual offscreen target and [prepare the scene](../../web/moon/prepare.js). Three.js [compileAsync](https://threejs.org/docs/pages/WebGLRenderer.html) can poll [parallel program completion](https://registry.khronos.org/webgl/extensions/KHR_parallel_shader_compile/). Restore the previous target even on rejection. The ordinary path still handles software rendering and contexts without the extension. This change can leave other work, including image uploads and post-processing programs, until first use.

## Results

Each cell below is the median of four new browser processes. Ready means the first game callback was requested after the initial render returned. A second callback ran throughout the load as a heartbeat. Its longest gap says how long that observer went without an update. Neither time proves the first pixel was presented.

| Variant | Replay ready | Longest gap | Title ready | Longest gap |
| --- | ---: | ---: | ---: | ---: |
| A · Original | 7,538 ms | 7,461 ms | 5,814 ms | 5,806 ms |
| B · Clock | 7,279 ms | 7,270 ms | 5,948 ms | 5,875 ms |
| C · Preparation | 3,355 ms | 407 ms | 3,963 ms | 787 ms |
| D · Both | 3,513 ms | 403 ms | 3,766 ms | 784 ms |

Within the same block, the median A → D change in readiness was −4,004 ms for a replay and −2,048 ms at the title. Even the smallest improvements were 3,553 and 1,737 ms. The remaining gaps matter. For example, the title can still fail to update for most of a second. A shorter ready time alone would miss that.

For a replay we also compared each tick with the elapsed time between observed callback entries. This reference starts at the first actual entry, keeps all real elapsed time and rounds down to whole ticks. It deliberately ignores the game's cap.

| Variant | Second callback tick, all four runs | Furthest ahead | Furthest behind |
| --- | ---: | ---: | ---: |
| A | 12 | 14 ticks | 0 |
| B | 0 | 0 | 16 ticks |
| C | 12 | 14 ticks | 0 |
| D | 0 | 0 | 2 ticks |

Preparation alone still leaves an old first timestamp. The clock alone can still lose time after a long real interval. We kept both changes. The deterministic pause checks also covered stale first stamps of 0, 10, 100 and 4,000 ms. Every corrected sequence gained 2, 3, 6, 8, 9 and 12 ticks after 17, 33, 50, 67, 83 and 100 ms, respectively.

## Scope and reproduction

Headless Chromium 145 on Windows, RTX 4060 via ANGLE D3D11, 1920 × 1080 Detail, pixel ratio one, loopback, sound off, parallel compilation extension present. The two sets of four blocks used the same [balanced order](start-plan.md). Each of 32 timed processes had a new browser profile. Driver, OS and file caches could persist. [Eight additional captures](start-runs.json.gz) used a fixed clock. We retained their SHA-256 digests. All four title PNGs matched each other exactly, as did all four replay entry PNGs. These checks leave animated transitions, new camera states and other devices open.

- `python -S studies/moon/start_score.py` rechecks order, pause results, timing and progress. The archive records timestamps in microseconds, in order of animation stamp, callback entry, callback exit and completed tick. The last queued callback can arrive before the capture poll. We keep it.
- `node studies/moon/start.mjs --check` builds the four variants in memory and replays the pause checks.
- With the site running, `node studies/moon/start.mjs` repeats the timed and fixed passes. Use the same dependencies as [the workshop](workshop.md). The local captures go in `.local/moon/start`. Use `--write` only if deliberately replacing the reference. Timings and screenshots depend on the machine.

New projects should also try a cold driver cache if available, a slow connection, a device without the extension, a pause with input held and a later scene that uses a new material. Test the ordinary start and deep links independently.
