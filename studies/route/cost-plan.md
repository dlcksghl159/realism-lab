# How much of one frame goes to the chase camera and the light?

Measure the authored depot in motion. Keep component costs distinct. Make no decision about a phone from a small viewport on a desktop GPU.

## Renderer

Use three fresh hardware Chromium processes on the same adapter. In each session use one WebGL 2 context, pixel ratio one and 1280 × 720, 1920 × 1080 and 844 × 390. Rotate the size order by session. Advance the jump driver and game camera at 30 Hz. At frames 1, 52, 119, 136, 178 and 191 hold the simulation and camera still for 8 warm-up and 24 measured rounds. The game still submits moving geometry and refreshes its shadows. Disable the ghost. Time four calls to the same stage per round.

| Name | Fill | Quality |
| --- | --- | --- |
| flat | Uniform | Light |
| local | Baked | Light |
| compare | Uniform | Full |
| full | Baked | Full |

Use a fresh GPU elapsed-time query around each draw. Rotate the order 0, 1, 3, 2 by adding the round index modulo four. This balances positions and ordered transitions within each set of four rounds. Read the four queries after the last one is ready. Check positive samples, disjoint flags, context, nonempty geometry and total draw counts. Record CPU submission time separately. Keep slow results. Report component median, nearest-rank p95, number beyond 16.667 ms, paired full/light ratios and per-session variation. A simple fallback is useful at a given resolution if local light quality reduces median GPU time by at least 20% relative to full in every session, with no higher pooled p95. The two quality tiers already exist. Keep the measurements even if this rule fails.

## Camera and interface

Measure the release path using its real script code, DOM, projected geometry and fonts. Replace only the renderer's final scene submissions with world-matrix updates while timing the interface. Keep device scale one. For each session and size, take the ordinary, scripted jump at 30 frames per second. Run two warm-up and six measured traversals. Use the touch HUD on the small landscape size. At each frame time the camera separately. Then measure one panel update through the final rectangle read, forcing pending layout to finish. Include forced style work from the marker and the fallback paths. Exclude driver and pose setup, scene draws, composition and paint. Aggregate into per-run means to reduce timer quantisation error. Report all runs.

The bounds above are work measurements. A synchronized presentation interval, motion-to-photon latency, thermal behaviour and human comfort need their own tests.
