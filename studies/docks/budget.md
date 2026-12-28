# What did the second camera cost?

**Keep the reflection available. We could not justify disabling it by default from this machine.** The fallback often saved time in the draw interval. Its clearest paired median saving was 0.169 ms at 1280 × 720. Our local rule required at least 0.5 ms and a saving in at least 32 of 42 pairs. No output cleared both. The horizon loses the moving boats and crane, so it also changes the image.

![All 168 paired changes in the draw interval. Green points show a saving from switching to the horizon, coral a regression. The four gold medians stay below the threshold.](budget.svg)

This is one RTX 4060, in Chromium 145.0.7632.6 with ANGLE on D3D11 and a single-threaded Godot 4.8 Web build. The small buffers ran on **the same desktop GPU**. The test does not predict thermal behavior on a phone, total frame rate, input latency or player preference.

## A boundary changed the answer

The [initial test](cost-plan.md) enclosed the full animation callback in an [elapsed query](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/). Despite large changes to the submitted work, all four paired medians were very close to zero. For example, on the first 1080p hold the mirror used 147 draws, the fallback 91. We published the [anomaly and follow-up](cost-note.md) before repeating the test.

The second test opened a query immediately before the first draw and ended it after the last. It used the previous settled draw count to predict that boundary. **All 24,192 samples matched** the original in draw count, session slot, camera, actor, clock, mirror dimensions and stage. Each pass used its own browser sessions and the same exported files. Both passes completed with no rejected sessions. Short instrumentation pilots are excluded.

| Output | Full callback, median difference | Draw interval, median difference | Horizon faster / tied / slower in draw interval | Worst loss using horizon |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 | −0.009 | +0.019 | 23 / 0 / 19 | 0.485 |
| 844 × 390 | +0.022 | +0.135 | 33 / 0 / 9 | 0.557 |
| 1280 × 720 | −0.025 | +0.169 | 31 / 0 / 11 | 0.520 |
| 1920 × 1080 | −0.037 | +0.069 | 31 / 1 / 10 | 0.574 |

Units are milliseconds. Each difference is **planar minus horizon** within the same session, order block and view. Take the median of each group of 24 frames first, then the median of the 42 differences. Positive means the horizon was faster. The 1080p medians per session were +0.105, +0.155 and +0.001 ms. In the original callback test even the sign at that size was different in all three sessions.

The second measurement deliberately leaves out operations outside the draws. Both elapsed queries can include idle time. The second run also recorded JavaScript wall time. At 1080p the median callback took 1.3 ms and the median submission span between draws took 0.3 ms. The elapsed query can extend well beyond CPU submission. Subtracting those clocks would not establish the amount of GPU work or where it waited. We have no evidence here to attribute the seven-millisecond cluster to a specific driver or engine mechanism.

## Per-frame distributions

Each cell shows median / nearest-rank p95 in ms across 1,008 samples. Subtracting these columns would break the within-view pairing above.

| Buffer | Callback, planar | Callback, horizon | Draws, planar | Draws, horizon |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 | 7.323 / 8.313 | 7.347 / 8.282 | 3.893 / 7.874 | 3.444 / 7.809 |
| 844 × 390 | 7.278 / 8.599 | 7.239 / 8.414 | 4.547 / 7.988 | 3.996 / 7.871 |
| 1280 × 720 | 7.064 / 7.780 | 7.098 / 7.771 | 3.811 / 7.595 | 3.379 / 7.568 |
| 1920 × 1080 | 7.085 / 7.722 | 7.098 / 7.783 | 3.679 / 7.631 | 3.395 / 7.632 |

## What else changed?

Paired draw-interval medians in ms. Trees means visible minus hidden. Interaction is the difference between those two tree costs. Sizing is the current physical mirror minus the old logical one. Field is the baked shoreline branch minus analytic contact with the texture resident in both cases.

| Buffer | Trees, planar | Trees, horizon | Interaction | Sizing | Field |
| --- | ---: | ---: | ---: | ---: | ---: |
| 390 × 844 | +0.001 | +0.038 | −0.052 | −0.130 | −0.034 |
| 844 × 390 | +0.083 | +0.043 | +0.161 | −0.004 | −0.039 |
| 1280 × 720 | +0.117 | +0.024 | +0.162 | +0.038 | +0.101 |
| 1920 × 1080 | +0.008 | −0.035 | +0.045 | +0.017 | −0.013 |

The two 1280 × 720 configurations have **exactly the same 602 × 338 mirror**. This control still moved by +0.038 ms. Values of comparable magnitude need caution. Even at 390 × 844, where the change removed 711,153 allocated pixels, the new size was faster in only 28 of 42 pairs and slower in 14. The [water study](water.md) motivates matching the drawing buffer. These timings leave the performance gain uncertain. Hiding all trees is a workload diagnostic. It removes a major part of the scene.

## Reproduce

[Callback observations](budget.json.gz) · [callback scores](budget-summary.json) · [first-to-last observations](span.json.gz) · [first-to-last scores](span-summary.json)

Each archive contains 12 JSON records. `rows` are `view, timeline step, stage, floor, block, position, arm, mirror width, mirror height, FOV, camera xyz, actor xyz, water clock`. Each row owns the following 24 entries in `samples`, in order. Entries contain sequence, draw count and query nanoseconds. The second archive adds `walls` in microseconds for the intervals before, inside and after draw submission. All positive, negative and tied counts, extrema and their (session, block, view) keys, and per-view and per-session medians are in the scores. Recheck them with Python 3.10+ and no dependencies.

```sh
python -S studies/docks/budget_score.py
python -S studies/docks/span_score.py
python -S studies/docks/budget_figure.py
python -S -m unittest discover -s tests -p test_budget.py
```

To repeat on Windows use Godot 4.8 with matching Web templates, Node 22, Playwright Chromium and a GPU with WebGL 2 elapsed queries. From a full Git clone, run the commands below in PowerShell. The staging script reads the [locked game revision](https://github.com/dlcksghl159/realism-lab/tree/6dc28ce/examples/harbor) locally without changing the checkout. Later revisions change the HUD.

```powershell
npm ci
$env:LAB_GPU = "1"
python studies/docks/budget.py --godot godot
node studies/docks/budget.mjs --pilot
node studies/docks/budget.mjs
node studies/docks/budget.mjs --span --pilot
node studies/docks/budget.mjs --span
python -S studies/docks/budget_score.py --capture
python -S studies/docks/span_score.py --capture
```

Fresh recordings stay under `.local/docks/budget`. The capture script refuses to overwrite sessions. With `--capture`, both sets of local trials supply the follow-up comparison. The stock verification path uses the published pair.
