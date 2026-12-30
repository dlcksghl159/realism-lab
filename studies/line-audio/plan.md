# Plan before replay

A reader advances during a bell, then again during footsteps. Rain should continue through the last, quiet line. [F05](../first-route/rubric.tsv) chooses immediate advance. The [Japanese developer](https://teratail.com/questions/272819) considered both stopping and waiting and reported a fix with Play. The sounds, timing, callbacks and rain here are our test design. [Prior guidance](../../skills/realism-lab/references/markers.md#decide-what-a-late-response-should-do) covers tagging and retiring future effects. Can we lose a sound by cancelling the right line?

## One controlled handoff

Use an audio frame as the time unit. Round absolute millisecond positions to the nearest frame. Half-open intervals put a boundary sample on the arriving line. Keep the same sources, gains and input for each rule. Text commits on the accepted input, even if the new line has no effect. Count an exact tie as an advance first.

- Enter A at 0 ms. A desk bell lasts 1,300 ms. A second mechanical click is already scheduled for 460 ms and lasts 150 ms. A separate latch can start only when a load completes at 600 ms. It lasts 250 ms.
- Advance to B at 360 ms. A boot lands immediately and lasts 460 ms. Another lands 240 ms later and lasts 420 ms. Their overlap is intentional. Inject a delayed cleanup of A's original playback slot 100 ms after the first advance. B has reused the slot.
- Advance to C at 720 ms. There is no new effect. Rain plays through the entire scene.
- Compare leaving effects alone, waiting for completion, stopping everything, replacing on new sound, stopping only active voices, guarding only by script line, trusting the slot during cleanup, and checking a fresh visit and playback identity. Give each shortcut the other protections where possible. Include a rule that cancels registered handles yet allows a late load. Keep a slow read as a control.

Score stale output time and lost intended output time separately for every cue. Add overlapping durations as voice time. Record rain loss separately. Compare to the eligible interval for that **visit**, including delayed starts that should succeed. Report the largest text hold and any first sample a cue produced outside its visit. Reject a strict solution for any wrong sample interval, missing intended layer, rain change or positive hold. Prefer a simpler rule if it also survives the cases below.

## Try to defeat it

- Advance one frame before, on and one after the prearranged click, the load and the second step. Include a tight double advance. Vary how long the first line lasts. Revisit A before the original load completes and keep the second visit eligible for its own callback. Reuse a slot within a visit too. A late completion may only clean up its own playback.
- Check a second, spatial case. Put a point source 5 m ahead of the listener and a reflecting wall 15 m ahead. At 343 m/s a single reflection has an extra 20 m to travel. Model the return at gain 0.16 for both bell and a rain emitter at the same point. Try cutting the direct input alone, clearing a shared delay, and cutting the visit's own return. Require unchanged room rain and no old bell after the cut. Consider when a designer would keep the room tail.

## Measure the cut

Synthesize original mono mechanical effects, boot impacts and rain at 44,100 and 48,000 Hz. No speech, music or downloaded audio. Measure a hard cut and linear releases of 1, 4 and 12 ms. Use whole frames rounded down so the release fits its budget. Do not admit any future onset during a release. Keep a common fading bus with a queued onset one frame away as a negative control. Only the hard cut is eligible for the literal zero-tail rule.

For an outgoing sample x and gain g, the change between adjacent output samples includes `x[i−1] × (g[i]−g[i−1])`. This isolates the gain change from the source's own motion. Compare the maximum absolute contribution to the step, actual adjacent sample change and residual energy. Sweep the cut by one frame through a bell and through the overlapping boots. Include quiet crossings. Use peak and 95th percentile across phases. Report cases where a ramp worsens the gain term. These are signal measurements. No audibility threshold is assumed.

Check the replay with an independent browser render if available. Inspect rain, old voice, incoming voice and text separately. Record actual build, untested devices and timing limits. Test starting muted, disabling sound during play, repeating, keyboard operation, lack of audio support, narrow displays and enlarged type. Keep a readable record of a fast pass. No speaker, listener or end-to-end latency claim.

## Follow-up after the scheduled render

Prearranged starts and stops matched the reference in one browser. That exercise gave the scheduler every future tap. Try sending the commands during rendering. Suspend an offline graph at requested times of 360, 460, 600 and 720 ms. Record the actual context frames. Close A and start B, run stale cleanup, resolve A's late latch, then close B. Use the actual frame at each suspension to predict the result. Keep the requested frame visible too. Repeat with the cleanup or load guard removed. Also give a single source two stop deadlines before rendering, then reverse their order. An old command might extend a sound even when it targets the correct playback.
