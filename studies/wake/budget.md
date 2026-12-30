# Which pass can the buoy afford to lose?

## Pilot

The full rendering path drew our 1,152 × 728 view in about 1.16 ms of median GPU time on a desktop RTX 4060 over 60 submissions. A CPU renderer, Chromium’s SwiftShader, needed about 134 ms even at 552 × 362, with multisampling removed, in seven submissions. These were different conditions. They told us to investigate low-end behavior before shipping a default. They cannot measure a player’s frame rate or compare hardware fairly.

## Plan for the next build

Capture the same moving views at the same resolution. Hold the surface query, marker, pose, input times and camera constant within each comparison. Try fewer sea vertices, simpler fittings, a lower shadow budget, a cheaper reflection and fewer lens samples. Keep each change independently controllable in the test before choosing a bundle. The goal is a lower workload with the smallest loss of useful detail. Include a fast case where a change brings little or no benefit.

- Use the two Chromium rendering paths on one host. Record version, renderer, dimensions, buffer sampling and timing API. Check Firefox and WebKit visually and functionally. A browser’s renderer label can be masked.
- Test the steady view, a crest, a reversal, a raised streamer, a tilted camera and another wave direction. Reserve different phases and views for the final comparison. Show pairs of frames at their display size.
- Measure submission and rendering separately. Warm up before timing. Vary order. Exclude invalid or unavailable timer queries explicitly. Keep measurements away from screenshot readback. Include an end-of-batch synchronization when measuring submission throughput. Report tails and variation across runs. A synthetic timed batch cannot establish event-to-photon latency.
- Compare against the full view as a **reference for retained appearance**. Record an overall difference and inspect the lamp, silhouette and waterline separately. Also check the sampled geometric surface at the marker against an independent continuous calculation. A smaller image difference can conceal an incorrect height, and a geometric improvement can lose the intended highlight.
- Keep a 2D section available. Test manual switching, loss of the graphics context, narrow screens, reduced motion and paused controls without an available WebGL 2 implementation.

The original controls and mathematical comparison must remain usable even if no 3D variant fits the frame budget. Decisions apply to this exercise on the tested host.
