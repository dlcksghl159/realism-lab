# What keeps moving when the timer stops?

![At a final time of five seconds, the left lantern rises from the hills to the sky. A late shutter leaves the launch washed out on the left. In the corrected game the boat, gauge and lake are clear.](after.webp)

**Give each visible result a lifetime.** A score can hold, a lamp can keep rising, a shutter flash can expire, and a camera can switch views without changing any of the above. We tried each of these in two of the [six games](../lookalikes/). We also found a case where the way we read the image affected the next drawing.

[Time the controls](#a-camera-button-changes-the-score) · [Check the observation](#can-the-test-change-the-next-drawing) · [Reproduce](#reproduce)

## A stopped timer and a moving light

In [Koi Courier](../lookalikes/A/request.md), visit the high right lantern, the middle one and finally the one low on the left. Move clear. At 5.00 s the score is final. Look again 41 and 251 ticks later. The pixels showing the time are unchanged. The bright core of the last lantern rises from row 269 to 84 in a 600-pixel picture. Freezing the scene would break that little ascent.

In [Lantern Run](../lookalikes/F/request.md), press Space to launch and again just before the five-second crossing ends. A flash should last 12 ticks at 60 Hz. Expose at tick 288 and it clears by the end. **Expose one tick later and it never clears.** The effect measures its age with a clock that stops exactly at tick 300.

Two assistants reported this separately while working on the heading of the boat. We kept the [original grades](../lookalikes/results.md) and investigated the flash afterward. The two left pictures above are intentional motion in the top row and an accidental hold in the bottom row. The bottom pair shows tick 480 after the same shot on 299. [Make the sheet](pairs.mjs).

### Keep the result, finish the effect

1. Capture the exposure tick once and leave the gauge and score there.
2. Give the flash its own elapsed ticks. Keep stepping until both sailing and the effect finish. Leave an explicitly paused replay paused.
3. Clear the effect on reset or a new run. Compare the warm-up, active picture, first expired frame and a much later one. Keep the shot **at the end minus the lifetime** as a control.
4. Compare with a reference that paints exactly the same game except for the flash. Checking only brightness would also accept some broken dark frames.

[Every heading, bank and shot](end.tsv) · [Change to the playable edition](../../web/second/flight.mjs) · [Test](terminal.mjs)

The 56 cases include two headings, two starting banks and 14 exposure times. Across all 44 late shots (289–299) the old overlay remained at 480. In the Chromium record it changed all 728,000 canvas pixels. The corrected result matched the no-flash image in every case. The archived and corrected versions drew the same picture at the stop for each input. The control exposures at 192, 287 and 288 had no persistent overlay. `first_clear_tick` is the first clear observation **from 300 onward**. It does not measure the earlier decay of an on-time shot.

We repeated the timing check in three engines, including a live key after a held replay at 299. We also repeated the [archived F judge](../lookalikes/F/judge.mjs). This build of WebKit lacks OffscreenCanvas. For the supplementary recheck there, a detached HTML canvas fills that role. The original graded run used Chromium without this adapter.

### What about the actual submissions?

The [first additional check](after.tsv) tested the lantern in all nine A submissions and four exposures in all nine F submissions, with and without the flash change. All nine A pictures retained the timer and the rise. All nine original F files held the late flash. These copies contain only four distinct scripts for A and three for F. They are related observations.

For A, `first` and `last` are the rounded mean row of bright yellow pixels inside a 50 × 417 crop starting at (201, 34). The counts are the mask sizes. `held` checks the time crop and completion label. For F, the first and last numbers are mean green × 100 at 300 and 480. Counts are pixels with every RGB component above 210. `held` tests exact equality of both pictures. The check used a provisional green cutoff of 119.00 and checked a further hold to 540. The nearest held late shot measured 120.52. The stricter [144 full-frame comparisons](reference.tsv) against each file's own flash-disabled copy agree. These observations were added after the grading.

## A camera button changes the score

In a second review a reader noticed that a live view swap replaced the frame timestamp. A replay advancing exact whole ticks skips this code. **We pressed the button twice, restoring the same bank, and shot at the same time.**

| Draw intervals | Swaps at 995 and 1,995 ms | No swaps | Both controls after the time fix |
| --- | --- | --- | --- |
| 20 ms | tick 192 · 100 points | tick 194 · 96 | tick 194 · 96 |
| 40 ms | tick 190 · 96 points | tick 194 · 96 | tick 194 · 96 |
| 10, 34, 16 ms repeated | tick 192 · 100 points | tick 194 · 96 | tick 194 · 96 |
| 40 ms until the exact peak | tick 187 · 90 points | tick 191 · 98 | tick 192 · 100 |

Shots occur at 3,241 ms, except in the last row at 3,201 ms. The policy takes the last drawn instant. The second row explains why we also test the gauge. Two shots equally far either side of the peak give the same score.

With 20 ms draws a swap at 995 discards 15 ms since the draw at 980. The second swap costs another 15 ms. In contrast, swapping immediately after the 980 and 1,980 ms draws changes nothing. Acting one millisecond after each also leaves the same whole tick in this particular test.

- **Keep elapsed time.** Rebase on start, reset and resume from a held replay. Keep the last frame timestamp during a normal bank change. That alone removes the paired discrepancies. Both exact-peak trials still read 191.
- **Keep an integer remainder.** Add elapsed microseconds × 60 and consume 1,000,000 units per tick. On its own that fixes 191 in the undisturbed control but leaves the camera problem. The game retains its 250 ms catch-up cap. This cannot recover an arbitrary suspension.
- **Check together.** Restoring both properties makes all twelve time observations agree with the target. The flash-only change retains all five timing errors. Fixing timing alone cannot expire the flash after travel ends.

[Schedules](swaps.tsv) · [One change at a time](parts.tsv) · [Live input test](swaps.mjs)

The harness feeds synthetic animation timestamps and a matching page clock, then uses key presses or dispatches a click to the real button. It compares the resulting gauge and digits with 12 nearby whole-tick pictures and separately checks the score against candidate printed numbers. The first Chromium record used points derived from the matched tick. The second run added the digit check and returned the same points. A Python accumulator independently checks the tick arithmetic. These checks exercise game code. They do not measure display latency or physical sampling.

## Can the test change the next drawing?

Our initial comparison read each game canvas directly. Two control shots that should already have cleared appeared different. It happened twice. On inspection the original and corrected images matched each other. The no-flash reference had been read fewer times. The mismatches at 192 and 287 involved **385,688 and 385,101 pixels**.

So we removed the edit. Take the original game on a new page per condition. Hold tick 480 after a shot at 192. Compare the first frame with seven more samples under each treatment.

| Sampling method in this Chromium run | First unequal sample | Different pixels | Largest channel difference |
| --- | ---: | ---: | ---: |
| Read directly without drawing again | none | 0 | 0 |
| Replay, then read directly each time | 3 | 385,688 | 108 |
| Replay, copy, then read the copy each time | none | 0 | 0 |
| Same copy measurement, plus a direct read between pictures | 3 | 385,688 | 108 |
| Replay eight times, copy only the first and last | 8 | 5 | 22 |
| Explicit readback flag on or off, direct reads after redraw | none within either run | 0 | 0 |

The extra direct read is the useful comparison. It is discarded. We still measure both versions using the **same copy operation**. Of 385,688 affected pixels in this shot, 3,652 changed by more than 12 in at least one channel. With a shot at 299 the corresponding counts were 377,796 and **three**. A large count of changed pixels says little about the severity of the visible change.

[Chromium 145.0.7632.6](read-chromium.tsv) · [Firefox 146.0.1](read-firefox.tsv) · [WebKit 26.0](read-webkit.tsv) · [Experiment](readback.mjs)

Each engine has 150 samples over three exposures. Firefox and WebKit had no differences within these series. A repeat agreed on all recorded numbers. A flag set explicitly to true and one set to false can produce different **first** images. The table compares each method with itself.

The [HTML standard](https://html.spec.whatwg.org/multipage/canvas.html#dom-canvasrenderingcontext2dsettings-willreadfrequently) describes a readback optimization hint. The [Chromium source for this version](https://github.com/chromium/chromium/blob/145.0.7632.6/third_party/blink/renderer/modules/canvas/canvas2d/base_rendering_context_2d.cc#L438-L480) contains a path that can disable acceleration after repeated reads when the flag is unspecified. We did not trace that path at runtime. We cannot name a driver cause or promise stability from copying. Five pixels differed even in the endpoint-only copy control.

For this comparison we used a separate surface, kept the game context untouched and checked matching poses against a no-op. If that control fails in your project, inspect symptoms, repeatability and the final composited output before changing a tolerance or the artwork.

## Reproduce

From the repository root, use Node 22 and Playwright as in the [original setup](../lookalikes/before.md). These scripts replay reviewed source files. Set `LAB_ENGINE` to `firefox` or `webkit` for the other installed engines in the terminal, readback and swap tests. Exact raster counts can change with the platform. The Python check reads the saved tables offline.

```sh
python -B studies/linger/check.py
node studies/linger/terminal.mjs
node studies/linger/terminal.mjs --playable
node studies/linger/readback.mjs
node studies/linger/swaps.mjs
node studies/linger/swaps.mjs --parts
node studies/linger/after.mjs
```

`terminal.mjs --direct` recreates the initial diagnostic without grading it. The terminal and swap runs compare decisions. The readback test reports differences from the archived numbers. The nine-submission check expects the same extra pass/fail outcomes and exact counts in the full-frame reference file. [The frozen study](../lookalikes/plan.md) contains none of these follow-up results.
