# A knock through the wrong door

Five samples across each opening brought the path length closer to the reference. **The sound moved 106° to the wrong side.** In this case the estimated path was 16 cm too long. Two openings on opposite sides of the listener were competing for a difference of just 7 cm.

[Play the two routes](https://dlcksghl159.github.io/realism-lab/echo.html) · [Scrub a moving source](https://dlcksghl159.github.io/realism-lab/echo.html#motion) · [Use the hearing guide](../../skills/realism-lab/references/hearing.md) · [Floor and arrival selector](../../skills/realism-lab/scripts/hearing.mjs) · [One mono voice](../../skills/realism-lab/scripts/pan.mjs)

## One knock

The [test plan](https://github.com/dlcksghl159/realism-lab/blob/7c483ef/studies/echo/plan.md) sets a **game rule**. The sound takes the shortest open path on a horizontal floor. The guard knows the first turn from its side. The range is a travel budget. A closed room blocks the sound. We use a path of zero width and ignore reflections, transmission, propagation delay, reverb, diffraction loss and human localization.

Put the listener at (2, 4.5) metres facing +x and knock at (14, 6.5). Use two side openings followed by two wide doors, plan `DWW`. The two possible lengths are 13.66756 m and 13.73969 m. A negative angle is to this listener's left.

| Rule | Chosen length | Bearing | Absolute length error |
| --- | ---: | ---: | ---: |
| Three points on each face | 14.198 m | −47.7° | 531 mm |
| Five points on each face | 13.824 m | +58.8° | 156 mm |
| Visible corners | 13.668 m | −47.7° | < 0.001 mm |

The extra points produced a better estimate of the path on the right. A coarse approximation on the left still lost to it. This example was selected after scoring as the largest direction error with five points. Below are all 340 partition layouts with 100 listener and emitter pairs each.

| Rule | Paths returned | Mean angular error | p95 | Over 15° | Wrong side | Missed cues | Extra cues |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Unobstructed radius | 34,000 | 31.99° | 71.85° | 23,368 | 13,170 | 0 | 53,350 |
| Reject blocked rays | 1,036 | 0° | 0° | 0 | 0 | 107,544 | 0 |
| Door centres | 34,000 | 14.76° | 47.16° | 15,613 | 5,627 | 28,302 | 0 |
| Three samples | 34,000 | 3.86° | 29.75° | 3,320 | 1,871 | 2,266 | 0 |
| Five samples | 34,000 | 2.14° | 11.91° | 1,228 | 1,688 | 926 | 0 |
| Visible corners | 34,000 | 0° | 0° | 0 | 0 | 0 | 0 |

Direction includes every returned path before testing range. “Wrong side” includes center versus either side. Each pair crosses six budgets, including a boundary at the axial distance. Of 204,000 decisions, 112,826 should receive a cue. The clear-ray test correctly aimed every report it returned and suppressed 95% of expected cues. A low angle error can hide poor coverage.

An [ordered aperture solver](apertures.py) in Python checks both faces and pulls a taut line through each possible slot sequence. The [JavaScript receiver](measure.mjs) connects mutually visible corners without the slot labels. All lengths in both directions matched within 0.001 mm on this fixture. In 1,612 cases two or more sequences were equally short. On three of those, solving from the opposite end chose a different initial bearing after reversing the route back. A reachable goal for a body still needs navigation clearance. [Full scores](arrivals.json) · [All JavaScript paths](arrivals.json.gz)

### Closing a door

We closed one entire partition in every two-wall test. A retained listener tree still delivered all 3,200 events. A fresh floor and listener delivered none. Reopening restored every original report. Refresh both geometry and receiver state. A sound already in flight needs an explicit policy of its own.

### Moving the hidden emitter

In 3,940 pairs two different hidden source positions had the same first turn at the same listener. We gave that point to the [finite memory tracker](../../skills/realism-lab/scripts/track.mjs). Both guards investigated, and the goals, stereo pan and eight-way caption agreed in all pairs. Passing the true emitter position instead changed every goal and pan. **1,694 pairs still had identical captions**. A screenshot of the caption cannot clear the guard.

## Holding a continuous sound

The [movement plan](https://github.com/dlcksghl159/realism-lab/blob/2e48b49/studies/echo/continuity-plan.md) fixes three scripts. Each has 160 two-second clips. We perturbed a source between two nearly equal paths, then moved it through the tie, then shut and reopened doors. A switch margin in millimetres retains the current opening while it is still available and within that distance of the shortest one.

| Selection | Switches at rest | Switches while crossing | Wrong crossing frames | Never settled on the far side | Delay in ticks, median / p95 / max |
| --- | ---: | ---: | ---: | ---: | --- |
| Shortest | 11,424 | 504 | 192 | 0 | 0 / 6 / 8 |
| 20 mm | 4,984 | 348 | 231 | 0 | 1 / 4 / 7 |
| 50 mm | 2,844 | 232 | 503 | 0 | 3 / 7 / 7 |
| 100 mm | 1,180 | 182 | 1,109 | 0 | 6 / 14 / 14 |
| 200 mm | 234 | 160 | 2,417 | 0 | 13 / 28 / 28 |
| 400 mm | 0 | 80 | 6,093 | 80 | 15 / 25 / 26 |
| First eligible | 0 | 0 | 9,440 | 160 | No successes |

The 60 Hz delay counts from the first clean tick on the far side to the start of its final uninterrupted selection. Failed crossings are excluded from delay. The small delay at 400 mm hides 80 failures. Every policy dropped closed routes immediately and cleared on silence. The eight-step disturbance alternates rapidly on purpose. Repeated phases and zero-amplitude clips are stress coverage, not independent observations.

**Transfer.** In one partition, 50 mm was the smallest tested positive margin with zero idle switches up to 16 mm of disturbance. It also eliminated the 4,284 shortest-path switches at those amplitudes in the other three plans. The median delay there rose from zero to five ticks, with a maximum of seven. At larger disturbances, 2,844 switches remained. Measure the relevant crossing before choosing a margin.

**Turning the arrow.** A unit bearing smoothed toward the shortest path missed every available opening on 9,696 of 19,200 crossing frames. That strict test can reject a ray grazing the edge by a hair. A secondary check after seeing the result found 3,488 frames more than 5° from every eligible arrival and 2,124 over 15°. Discrete choices hit an available opening throughout. This tests an arrow on the floor. A listener may still prefer an audio crossfade. [Scores](continuity.json) · [Choices](continuous.json.gz)

## From direction to samples

The [output plan](https://github.com/dlcksghl159/realism-lab/blob/17e6886/studies/echo/render-plan.md) uses [one original impact](../../docs/media/echo/knock.js) and a mono source routed through a Web Audio stereo panner. We rendered 192 directions at 44.1 and 48 kHz in stereo, centered and muted modes in each browser. That gives 3,456 event slots. The muted path deliberately creates no voice. The two range tests per slot and the captions were independent of the mix.

| Playwright 1.58.2 build | Host | Largest channel gain error | Peak absolute sample at 0.25 gain |
| --- | --- | ---: | ---: |
| [Chromium 145.0.7632.6](chromium.json) | Windows | < 0.00000014 | 0.2225 |
| [Firefox 146.0.1](firefox.json) | Windows | < 0.00000019 | 0.2225 |
| [WebKit 26.0](webkit.json) | Ubuntu 24.04 under WSL | < 0.00000015 | 0.2225 |

The Windows Playwright WebKit build exposed neither Web Audio context. We ran both rates on Linux WebKit. Every available run met the gain and energy thresholds with silent gaps, no missing active events and no incorrect captions. These are offline samples before any speaker, device setting or listener.

The 528 front/back pairs with matching lateral offsets had matching stereo waveforms within 0.00001. **432 pairs had different text**. The remaining 96 shared a coarse left or right sector. A visual cue can carry more information than this stereo mix. For a hidden emitter, base both on a permitted direction. For a critical threat, check whether a player can turn in time.

## Reproduce

Use Python 3.10+ and Node 22. No third-party Python packages are needed.

```sh
node tests/hearing.mjs
python -S studies/echo/arrivals.py
python -S studies/echo/continuous.py
python -S studies/echo/web.py
```

The first two Python scorers run the JavaScript and check raw bytes as well as the complete score tables. Add `--archive` to either scorer to use just the recorded stream. The `--write` option replaces a baseline and is unnecessary for checking it. Binary floating-point digests can vary across runtimes. Inspect a difference before accepting a new baseline.

For the sample check, install the repository's Playwright version, install the browsers, then serve `docs` at `http://127.0.0.1:4178/`. Run `node tests/ears.mjs` once each with `LAB_ENGINE` set to `chromium`, `firefox` and `webkit` on hosts with Web Audio. Use `--record` only to collect a new local build report. The test uses OfflineAudioContext and never records a microphone.
