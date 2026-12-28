# What does a second view cost?

Farwater is playable with a planar reflection or a precomputed view of the horizon. The [reflection pilot](water-note.md) also found that the mirror resolution was tied to the size of the virtual canvas. We have seen the seven photo views, a WebGL game replay, dimension checks, and the [route test](../route/) from another renderer. No timing queries have been collected on this game. Lock the rendered study revision before timing. Use the new water shade and final prop geometry in all arms.

## Matched conditions

Drive the [recorded key presses](passage.gd) in an isolated Godot Web export with the normal HUD, lights, shadows, materials and renderer. Freeze the game and camera at steps 1, 80, 127, 220, 328 and 434 on this timeline, counting the first forward input at 1. Add a seventh view at the rescue station, with the photo HUD hidden. Keep rendering during each hold. Restore play between holds. Check the crossing against the reference stages, jump count, falls and recalls.

| ID | Reflection | Forest | Water contact |
| --- | --- | --- | --- |
| 0 | Physical scale | On | Field |
| 1 | Physical scale | Hidden | Field |
| 2 | Horizon | On | Field |
| 3 | Horizon | Hidden | Field |
| 4 | Logical scale | On | Field |
| 5 | Physical scale | On | Analytic |

Physical scale means 47% of the drawing buffer capped at 810 on its longer side. Logical scale uses the old 47% of the layout size with an 810 width cap. Keep the field bound in the analytic arm, changing only the uniform branch. This times shading after resident textures are available. The horizon does not include the moving structures. Removing all tree cards helps locate work and changes the image. Neither is a test of equal visual quality.

## Sampling

Use Chromium on one Windows machine with hardware acceleration. Request drawing buffers of 390 × 844, 844 × 390, 1280 × 720 and 1920 × 1080 at pixel ratio 1. Check actual buffer and mirror sizes. Allocate three fresh browser sessions per size. Rotate the viewport order across repeats. In each session and view, run two blocks of the six conditions. Use `0 1 5 2 4 3` and add `2 × session + block + view` modulo 6. Each condition then occupies each slot once per view over all six blocks and has every other immediate predecessor once within a block.

Allow 12 settling draws per condition. Keep the next 24 GPU timings with no outlier trimming. This gives 24,192 measured frames, grouped in 168 view blocks. Validate draw calls in an instrumentation pilot. Use [WebGL 2 disjoint timer queries](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/) around the callback issuing the engine draws. Collect results asynchronously. Reject missing, disjoint, overlapping or skipped samples and repeat affected sessions. Retain the reason for exclusions. Keep other graphics benchmarks and captures off this machine during timing. The interval can include idle time between submitted commands. This is neither end-to-end latency nor a phone benchmark.

## Readout

- Show per-size median and nearest-rank p95 with raw observations. Preserve pairing by size, session, block and camera. Take the median of the 24 timings in each cell, then summarize paired changes and the count in the opposite direction. Report the slowest paired regression.
- Main comparison is `0 − 2` for the mirror. Recommend the horizon option for a tested size if this saves at least 0.5 ms at the median of paired changes and saves time in at least 32 of 42 pairs. This threshold is a local spending decision. Keep the visual choice with the player.
- Also report `0 − 1` and `2 − 3` for trees, their difference for the interaction, `0 − 4` for sizing and `0 − 5` for the contact field. Expect different signs for sizing at different resolutions. Keep a no-size-change control at 1280 × 720. Treat small changes against this control as uncertain. The visual diagnostics decide which reflections are valid.
- Do not extrapolate to a frame rate, infer playability from GPU time alone, or treat repeated draws of a frozen view as independent players.
