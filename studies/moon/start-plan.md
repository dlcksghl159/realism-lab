# Does loading time reach the first decision?

A follow-up prompted by the first runs of the [clock survey](pace-plan.md). The first animation timestamp preceded the time when the page marked itself ready. The second callback then advanced twelve ticks, the full 100 ms limit. The first load also took much longer than the next few. Test each observation separately. Leave the first archive intact.

## Change two things

1. When the game has no previous frame, give the new clock a lower bound from a fresh reading on entry to the callback. Leave subsequent scheduling on the regular animation timeline, with a monotonic floor. The comparison uses unadjusted animation stamps. A load, a new run and a return from pause all start with no previous frame.
2. After preparing the scene and before drawing for the first time, ask Three.js to compile the scene for the game's normal offscreen output. Allow rendering tasks to run while the renderer waits for parallel compilation where supported. The comparison goes directly to the first render. Hold the optics, material sources, assets and mesh budgets fixed. Both paths render once before announcing readiness.

Call the old pair A, clock alone B, preparation alone C and both D. Test the four orders ABDC, BCAD, CDBA and DACB. Run one set with a tick 90 west replay from a link and one set opening on the title, for 32 new Chromium processes in sequence. Headless, Windows, ANGLE D3D11 requested, loopback, 1920 × 1080, ratio one, Detail, sound off. Use a fresh browser profile every time. Operating system, driver and file caches may persist.

## What to keep

Time from navigation to ready, the longest gap during loading on a separate animation heartbeat, raw timestamps, actual entry and exit times, and tick at the end of each game callback. For the link, capture through at least tick 120. For the title, capture at least one second of callbacks after ready. Reject hidden documents, wrong settings, a stalled page or a missing callback sequence. Keep long frames. Record the first and worst regressions as well as within-block median differences. Observer work and browser scheduling can affect these numbers. A heartbeat cannot prove a new frame reached a screen.

The clock goal is to remove any progress attributable to the old timestamp. Compare observed progress with a reference starting at the first callback's actual entry and counting elapsed time through the current callback entry. Report both early and late errors in ticks. The reference ignores the 100 ms cap, so late progress after a long genuine interval is possible. Separately exercise stale timestamps at 0, 10, 100 and 4,000 ms across a simulated pause. Verify identical progress when timestamps are current.

For preparation aim to reduce the longest heartbeat gap without adding more than half a second to median readiness. No speed claim from shorter startup alone. Check for visible differences in matched snapshots of the title and west entry on the same browser. Do not ship a preparation step that changes that rendering. Treat software GPU, disabled extensions and a real mobile device as distinct cases.
