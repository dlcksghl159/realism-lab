# The first gap was longer than the first crossing

[Run the west route](https://dlcksghl159.github.io/realism-lab/moon/?drop=90) · [Plan](pace-plan.md) · [Capture](pace.mjs) · [16 runs](pace-runs.json.gz) · [Score](pace_score.py) · [Results by segment](pace.json)

It takes 3,290 simulation ticks to get home. A film editor can spend a second making each frame and still deliver the run in 27.42 s. We wanted to know when the game itself would get there.

We ran the same route 16 times without the film clock. The first recorded interval was **7,931.8 ms**. The first callback carried an animation timestamp of 152.4 ms even though the game only marked itself ready at 8,090.5 ms. These times overlap. Adding the loading time to that interval would count most of the same wait twice.

[Animation callbacks share a timestamp within a frame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame). That timestamp can be old by the time a callback runs. The next callback advanced the game by twelve ticks, the entire 100 ms allowance. We saw that same step on every run, even with Light graphics and a warm browser. We kept the observations and designed a [separate test of the starting clock](start.md).

## What happened after the first callback

All runs finished at tick 3,290 with the three dials in the same order. In the table each percentile is the median of four per-run percentiles. Long gaps are totals. The last column excludes only the first interval per run. The archive keeps every interval.

| Setting | Drawing buffer | Intervals | Median | p95 | p99 | Over 35 ms | Over 35 ms after first interval |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Detail | 1920 × 1080 | 6,071 | 18.0 | 18.15 | 18.5 | 8 | 4 |
| Balanced | 1373 × 772 | 6,089 | 18.0 | 18.15 | 18.5 | 6 | 2 |
| Light | 864 × 486 | 6,091 | 18.0 | 18.10 | 18.5 | 4 | 0 |
| Auto | Stayed on Detail | 6,084 | 18.0 | 18.10 | 18.5 | 6 | 2 |

**All 24 gaps over 35 ms started before the first dial finished winding.** From the first completion until home, all segment p95s were between 18.1 and 18.3 ms. Within blocks, the median change in p95 from Detail to Light was −0.05 ms. We cannot infer a material improvement in typical cadence. Light also disables several effects. It is a poor experiment for estimating the cost of one pixel.

The span of recorded timestamps was within 500 ms of nominal in all four Light runs, all four Balanced runs, all four Auto runs and three Detail runs. The exception was the very first launch. The automatic setting never stepped down here. This leaves its response to sustained pressure open. The callback bodies themselves took 0.7–1.0 ms at p95 across the 16 runs. They include CPU work and any waits inside the callback. A submitted draw can continue executing on the GPU after a function returns.

## How to reproduce

This archive used [the build before the clock change](https://github.com/dlcksghl159/realism-lab/tree/ef41efa235d2bdcfb8204b63d54c87346ca9c992/docs/moon), Chromium 145.0.7632.6, headless on Windows, ANGLE D3D11 and an RTX 4060. One fresh browser process hosted all 16 isolated page contexts. A new context can share a shader cache with an earlier one. The first row is the only initial process launch. We added an observer that read a short state snapshot after each game callback. Its overhead remains in the schedule. The reported intervals are differences of callback timestamps. They cannot establish GPU duration, display cadence, motion-to-photon latency or performance on a phone.

Run `python -S studies/moon/pace_score.py` to rescore without a browser. With the site running, use `node studies/moon/pace.mjs` to make a **new** recording of the current build under `.local/moon/pace`. The capture reads the digest of the local game bundle. Serve the same revision as your checkout. To repeat the historical setup, serve the archived `docs` at the link above and run the capture with `--served` to read that server’s manifest. Do not expect identical timings. `--write` replaces the archive deliberately.

Each row stores the animation timestamp in microseconds, callback time in microseconds, current tick, actual width, actual height and selected tier. The scorer reconstructs the clock with the original cap, checks every tick, checks tier sizes and groups gaps by the starting tick. The [field guide](../../skills/realism-lab/references/evidence.md#timing) describes which numbers to take back to your game.
