# The pause that p95 missed

[Play the first order](https://dlcksghl159.github.io/realism-lab/tea/?day=1) · [Measurement plan](stall-plan.md) · [32 runs in order](stalls.json) · [Harness](stalls.mjs)

A guest turns over a note. Nothing moves for a fifth of a second. The p95 callback gap tells the same story with and without the pause.

## One order in a fresh browser

Chromium 145.0.7632.6, Windows, headless, ANGLE D3D11, GeForce RTX 4060, local HTTP, 1440 × 810 drawing buffer, scale 1. Eight runs per row. Columns in milliseconds are medians of per-run observations except **Worst**. The two event columns are the largest gaps intersecting the corresponding window. **Over 50** counts every gap over 50 ms in the eight runs combined. **Calls** counts shader compilation calls after activation.

| Treatment | Live | Stream | Reply | p95 | Peak | Worst | Over 50 | Calls |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Baseline | 2143.4 | 45 | 206.7 | 8.1 | 206.7 | 226.1 | 8 | 6 |
| Draw first | 2231.35 | 8.35 | 169.5 | 8.1 | 169.5 | 214 | 13 | 0 |
| Isolate queue | 2291.2 | 43.25 | 8.45 | 8.1 | 43.25 | 55.8 | 1 | 6 |
| Both | 2360.1 | 8.3 | 8.5 | 8.1 | 9.45 | 15.9 | 0 | 0 |

1. **Draw first.** Render the jet, wet glass and impact bubbles once at 1.52 seconds, immediately followed by the opening view, before reporting live. Across all 16 such runs the interaction made zero shader compilation calls. A stall remained at the reply. The larger count of long gaps in the draw-only arm is a reason to inspect the tail even when the stream looks fixed.
2. **Isolate queue.** Give the small element that replaces the upcoming orders with the guest's note a single `transform: translateZ(0)`. No change to the note itself. This intervention tracks a large reduction at the reply here. It cannot force a particular browser to allocate a layer.
3. **Both.** The median time to the first live callback grew by 216.7 ms relative to baseline. The static ticket and game controls are already available during preparation. The extra work and possible compositor memory cost may be a bad trade on other hardware. Keep a still mode.

## Take this to a different game

Mark the first inventory opening, hit spark or subtitle change relative to the action that causes it. Log every animation callback from before the action through the response. A gap starts at the **previous** sample. Include any interval that straddles a window boundary. Alter one cause at a time, then combine them. Retest initial load, hot repeats, resize, long play and a constrained GPU before adopting the change. On a TV or phone, also check what actually reaches the display.

These are gaps between JavaScript callbacks. They cannot show when pixels were presented, how responsive a physical controller felt, or whether time was spent on a particular GPU operation. The harness does not block for a GPU readback. OS, browser and driver caching and unrelated work can vary across runs. The balanced order reduces simple order effects. It does not make the observations independent.

## Reproduce

The [recorded build](https://github.com/dlcksghl159/realism-lab/tree/8d82b764e12ceb6a4f1ecf1b7b9cc462050a49a6) predates the optional switch controls. Check it out in a separate worktree, run `npm ci` and `npx playwright install chromium`, then serve `docs` over HTTP on loopback port 4178. Follow the [run instructions](stall-plan.md). The harness serves the CSS and builds the two variants of the game controller in memory. The archived hashes identify the renderer bundle and the concatenation of CSS and controller source. For the current article, `node tests/stalls.mjs` checks the schedule and recomputes the table from all observations without starting a browser.
