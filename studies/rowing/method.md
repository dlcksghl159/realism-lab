# Which command stopped the boat?

The [plan](plan.md) was pinned in `b9ef058` before any trials. We recorded the ordinary course and compared it with an independent calculation before opening the reserved pair. The subsequent reader, localization and UI checks left both ordinary data files unchanged. This is a constructed regression test. The [reports](search.md) supply the problem and competing expectations. The timing and distances below are invented.

## One input path, two boats

Both bow markers start at x 176. A step lasts 50 simulated milliseconds. Full forward steering adds 8 units, reverse subtracts 8 and half forward adds 4. The white boat follows the current steering without a burst. The red boat runs the selected rule. A granted burst adds 12 units forward on each of six steps, including the granting step. Only one is available per run.

Process all delivered transitions in order before checking a pending activation at that step. Then apply steering and any bonus. Judge x ≥ 464 immediately after step 40. Continue through step 56 even if the gate was missed. The playable course has a left bank at x 148. No scored run reaches that clamp.

- Press at 10. For a hold of length `d`, release before applying step `10 + d`. Readiness normally begins at 32. The **ready** control moves it to 10. In **release**, letting go at 32 cancels the waiting request before it can fire.
- **Again** releases at 15, presses at 37 and releases at 39. **Repeat** supplies repeated downs at 15 and 32 without releasing. **Between** delivers a release and new press, in that order, just before 32. Long holds end at 34.
- The three steering variations replace steps 14–17 with neutral, reverse or half forward. Each has a matching `-free` run without a burst request. Half strength is synthetic. The keyboard runs supply ordinary directional transitions.

## Results on the ordinary course

[All 75 comparisons](course.tsv) · [392 browser samples](course-keys.tsv) · [Contract scores](contracts.tsv)

| Steering and input | Rule | Steering gap | Mismatched steps | Recovery | White / red at 40 | Launch |
| --- | --- | ---: | ---: | ---: | --- | --- |
| Straight, no burst | Block | 0 | 0 | 0 ms | 496 / 496 | None |
| Tap | Block | 8 | 1 | 50 ms | 496 / 488 | None |
| Hold 4 | Block | 32 | 4 | 200 ms | 496 / 464 | None |
| Hold 5 | Block | 40 | 5 | 250 ms | 496 / 456 | None |
| Hold 24 | Block | 192 | 24 | 1200 ms | 496 / 304 | None |
| Hold 24, reverse | Coast | −64 | 4 | 200 ms | 432 / 496 | None |
| Hold 24, reverse | Fresh | 0 | 0 | 0 ms | 432 / 432 | None |
| Hold 24, reverse | Hold | 0 | 0 | 0 ms | 432 / 504 | 32 |
| Release at 32 | Hold | 0 | 0 | 0 ms | 496 / 496 | None |
| Release at 32 | Queue | 0 | 0 | 0 ms | 496 / 568 | 32, already released |
| Ready at 10 | All five | 0 | 0 | 0 ms | 496 / 568 | 10 |

**Block** halts motion after a refusal until release. **Coast** uses the previous step’s direction and speed during that interval. Both take a new press to launch. Coast also ignores the four neutral samples, adding 32 unwanted units, and the half-speed samples, adding 16. Reversing gives the biggest discrepancy, since each step substitutes +8 for −8. Distance traveled alone gives zero loss on that reversal.

**Fresh**, **hold** and **queue** all read live steering. Fresh discards the refused request. Hold permits one launch at readiness only if the request is still held. Queue deliberately retains it across release. That latter rule might suit an explicitly queued order. On **again**, an old request consumes the only burst at 32, leaving nothing for the new press at 37. This counts as one unexpected start and one missing start for either promise.

In [contracts.tsv](contracts.tsv), each requested promise defines an expected activation step and owning press, or no activation. `exact` requires both values to match. The five ordinary disagreements between fresh and hold are the long and repeated holds and three changes in steering. Blocking also gets 15 of 15 fresh activation decisions correct while making ten steering errors at the run level. `steering_fail` counts runs with any wrong steering. `no_flag` counts cooling attempts with no flag in any drawing. The menu contains repeated controls and unequal challenges. Counts describe only these inputs.

## Reserved transfer

[24 comparisons](transfer.tsv) · [448 browser samples](transfer-keys.tsv)

| History at step 32 | Button level at 31 and 32 | Fresh press required | Compare adjacent levels | Hold until ready |
| --- | --- | --- | --- | --- |
| Continue holding | Down, down | No launch | No launch | Launch press 1 |
| Release, press again | Down, down | Launch press 2 | No launch | Launch press 2 |
| Repeated keydown | Down, down | No launch | No launch | Launch press 1 |
| Release only | Down, up | No launch | No launch | No launch |

The continuous and fresh-press histories have the same button level at **every** boundary. Any deterministic rule with just those levels, the same initial state and the same timing must produce the same result for both. The two required answers differ for a new-press binding. Retain delivered transitions until the simulation consumes them. A device offering only snapshots cannot recover an unseen release by changing the cooldown rule.

For the drawing challenge, continue all motion but leave the canvas unchanged at steps 10–17. At 10, the simulated marker advances to 256 while the painted marker remains at 248. At 18 the marker reaches 320 on both paths. A flag timed to steps 10–15 is never drawn. A flag kept for six drawing opportunities appears at 18–23. A one-step tap released at 11 has been up for seven steps already. The delayed flag refers to an earlier refusal. This tiny race has a single flag slot. It does not establish a useful duration or how to prioritize overlapping feedback.

## Independent checks

- [capture.mjs](capture.mjs) obtains the two summary tables from the page’s JavaScript. Separately it drives seven ordinary and eight reserved keyboard runs with Playwright in an offline page. A capture-phase listener checks browser event order, repeat and trusted delivery against the requested sequence. Each recorded boundary follows a 50 ms manual advance. Key release after step 56 is cleanup. No hardware timestamps or identity are recorded.
- Before each advance, direction and action events are delivered through the browser. The observer compares each live simulation record with the corresponding scripted record. It then scans canvas backing pixels without receiving either expected x coordinate. Across the full width it finds each 8-unit prow bead by its distinct flat center color and reads a scan line through the red diamond. The scene is drawn at twice its 832 × 436 art size. Coordinates in the tables use art units.
- [check.py](check.py) represents presses as half-open intervals, selects the first eligible interval and sums steering displacements independently. For the sampled rival it merges adjacent down intervals. It checks every table value and the separately captured events, pixels and flags, and verifies that the two reserved level histories agree. Run with `--scores` to print the contract table.
- [verify.mjs](verify.mjs) checks replay, seeking, boundary conditions, reset, a synthetic focus loss, mixed pointer and keyboard input, a release outside the button, fullscreen, reduced-motion mode, live language switches and ordinary clock playback. It checks all nine languages at widths of 1280 and 320 CSS pixels and at 320 with doubled root text. The optional `--cover` writes a new opening-frame WebP when absent. In an empty scratch copy with the project dependencies available, use `node capture.mjs --record course` and then `node capture.mjs --record transfer` to generate fresh measurements. The writers refuse to replace existing files.

## Read each row

In the summary files, `steering_gap` is the sum of requested minus applied steering through 40. `path_loss` takes absolute values before subtracting. `wrong` counts mismatched steps through 56. `resume_ms` measures from the first mismatched nonzero command to the next correctly applied nonzero command. Zero means none was lost, including when coasting through a neutral command. `peak_x` is maximum absolute bow separation through 56 **including** any bonus. `activation` and `owner` are zero for no launch. `still_held` refers to the owning press at launch. A missing flag uses zero for `first_flag`.

In the keyboard files, `events` records the independent listener’s R, L or B for right, left or burst, with + for down, − (ASCII hyphen) for up and * for repeat. A lone hyphen means no delivery. `press`, `release`, `held`, `denied` and `consumed` carry the game’s interpreted press IDs, zero when absent. `axis` is the requested deflection. `move` and `bonus` are separate displacements. `red` and `white` are simulation coordinates. `draw_step` names the latest drawn step. The last three fields are independent pixel readings of both boats and the flag.

Recorded with Python 3.10.10, Node 22.17.0, Playwright 1.58.2 and headless Chromium 145.0.7632.6. A local check of the hosted transform used the repository’s four existing study fonts with requests intercepted offline. No publication was involved. Live playback advances at most one step per animation callback, so a slow display can lengthen wall time. The omitted drawings are an explicit test schedule. Canvas readback establishes neither physical presentation nor player perception.
