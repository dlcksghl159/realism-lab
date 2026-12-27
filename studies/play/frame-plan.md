# What gets rendered while you play?

Report the time for one moving view and for a settled view separately. The 16 samples in the still-image comparison cost 16 draws over time. Include the local shadow refresh the game needs when the pump moves. Request no player input. This is a component test of the same browser renderer and nine assets as [the lighting test](image-plan.md).

Use three new hardware Chromium sessions, WebGL 2 and 1280 × 720, with no simultaneous rendering job. Test the five home cameras in [views.json](views.json) with the handle at rest. Use the locked [renderer](renderer-lock.json) and selected engine smoothing. Surround each treatment with one GPU elapsed-time query. Count submitted triangles and calls across all draws. Reset counters outside the query. Reject a disjoint clock, software render, loss of context, missing output or non-positive sample. Keep slow samples.

| Treatment | Samples in the timed work | Change |
|---|---:|---|
| single | 1 current | Cached shadows |
| room | 1 current | Same three local terms off as the paired image test |
| refresh | 1 current | Advance only the liquid revision to force the local shadow map redraw |
| directional | 1 current | Filter 3, the directional candidate in the metal test |
| settled | 16 total | Accumulate a complete still with the selected filter |
| room16 | 16 total | Same 16 draws as settled, with local terms off |

Run twelve warm-up and 24 retained rounds at each camera in each session. Rotate the camera order between sessions. Balance treatment positions and ordered transitions within each set of six rounds using the shifts of `0 1 5 2 4 3` modulo six. Keep at most six pending queries. Report median and nearest-rank p95 per treatment and the median of matched ratios. Include the aggregate and each session. Treat adapter and browser as one measured setup.

The cold load, first compile, fluid updates, animation, input handling, UI, audio, screen presentation and end-to-end latency are out of scope. GPU elapsed time during commands can include idle periods. A reciprocal is not an observed game frame rate.
