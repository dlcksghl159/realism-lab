# Camera recovery test plan

The first pass was a constructed answer to a developer asking in Spanish how to test reversing out of a tunnel. We already knew the roof case at 30, 60 and 120 Hz. Resetting the near distance every frame produced a 3.8 m inward step. Keeping the short near distance until full extension was clear reduced it, at the cost of more time at the short setting. A permanently short near plane avoided the step on that roof. These observations motivated the next tests.

## Choices fixed before the extension

The renderer and the cast must use the same near distance in a frame. Try the standard plane at 0.20 m and halve it on failure down to the stated minimum. Always recast at the current anchor.

| Rule | When to restore the standard plane after a fallback |
| --- | --- |
| Retry | As soon as the minimum pose at 0.20 m is legal. |
| Full | Once the standard cast permits the full 4 m arm. |
| Match | Once the standard cast permits at least the current shorter plane's distance limit, within 0.000000001 m. Use the standard cast's actual limit on restoration. |
| Fixed | Use the minimum near distance throughout. |

Full and Match try the previous near distance again if they cannot restore the standard one. They may need another halving. Neither rule steps back through intermediate settings on recovery. If even the minimum fails, count the sample, emit no pose and clear history. Start fresh at the next valid pose. Exclude both sides of a gap from step comparisons. The real game needs an alternate shot there.

Run the [actual camera helper](../../skills/realism-lab/scripts/boom.mjs) with a 0.03 m skin and 0.12 s extension half-time. Compare the largest decreases and increases in arm length between consecutive valid samples, time at each smaller near distance, switches of near distance and rejected sample count. Check the two stops in the history test separately. Compute adjacent ideal 24-bit forward depth codes around 10, 100 and 500 m with a 1,000 m far plane.

## Fixtures

All coordinates are metres. The anchor is at `(0, 1.5, z)`, the eye moves along +Z and looks along −Z. World up is +Y. Default aspect is 16/9, vertical field of view 90°, floor 0.10 m and sample rate 60 Hz. The roof spans X from −2 to 2, Y from 1.65 to 2, Z from 2 to 3. Unless changed below, move from z = −3 to 4 and back at 1 m/s. Include the last sample. Each pose owns the interval up to its successor.

| Case | Change | Question |
| --- | --- | --- |
| roof | 30, 60 and 120 Hz | Does the pilot reproduce? |
| slow, fast | 0.5 and 4 m/s | How much does a meter-per-tick result depend on speed? |
| narrow | 60° vertical field of view | Does the original plane still hit? |
| wall | Add a wall at X [−2, 2], Y [0, 3], Z [4.75, 5.25]. Wait four seconds at z = 4. | Can Full keep the small near plane needlessly while a different surface limits both casts? |
| stops | Wait two seconds at z = 0 on each leg. | Can identical player poses differ even after waiting? |
| low | Lower the roof underside to Y = 1.58. | Does the system report failure when neither lens fits? |

## Reserved cases

Run these after fixing the first comparisons. Retain the same rules even if another rule would help.

- **rail, portrait.** Replace the roof with a side rail at X [0.24, 0.34], Y [1, 2], Z [2, 3]. Try aspect 4/3 and 9/16. Check a lateral collision and an aspect where the blocker may no longer matter.
- **double.** Keep the original roof. Add a second lintel at X [−2, 2], Y [1.58, 2], Z [3.4, 3.8]. Allow 0.05 m as the smallest near distance. Check for a new step even if the original restoration problem disappears.

These are synthetic probes. The person choosing the first route also designed the extension. A second calculation can check the geometry while leaving the artistic decision open.

## Sampling amendment before the reserved cases

The first implementation computed each position as a start plus a fraction of the segment. The 60 Hz return reached −1.8500000000000005 m at tick 771, although the outbound leg reached −1.85 m at tick 69. The full-length pyramid just touches the roof at −1.85 m. That tiny difference restored the standard plane one tick earlier and gave Full 5.916667 s of reduced near distance. The pilot had given 5.933333 s.

For every route we now add the integer tick weights before dividing once. Both visits sample the same position and the pilot duration is recovered. This is an input change for a matched test. A game's moving camera can still land on either side of that contact. All 36 initial case and rule combinations agreed with the straight-axis calculation at the recorded resolution before the three reserved cases were opened.

## Follow-up chosen after the 48 replays

The stops exposed a persistent difference in framing. The double lintel left both waiting rules at 5 cm for 6.10 s. Both results informed this follow-up, so none of the original cases is a fresh test of it.

Try actively shortening the arm on the smaller plane as soon as a larger plane has a usable pose. Seek the largest feasible near distance, including an intermediate one. Return to it when the previous arm already fits. Otherwise request an inward step no greater than 1, 2 or 4 m/s times elapsed seconds, stopping at the larger plane's limit. Always obey the current smaller plane's actual collision limit first. A real collision can demand more movement than the request.

Use every original route. Add **rush** with the rear wall and the fast route, without a stop. Compare the end of both two-second stops, reduced-plane durations and inward and outward steps. Check whether the wall can force a larger inward step than requested. Keep these rows in a separate table and leave the original four rules unchanged.

### A failed comparison in this follow-up

The first rule restored when the old arm was at or below the larger plane's limit. At tick 376 of **double**, that plane allowed exactly 0.20 m, its minimum. The previous eye distance was 0.20000000000000007 m in the helper and 0.19999999999999998 m in the second calculation. Only the second restored, for one tick. This gave it two more lens changes in each of the three speed tests.

The revised rule checks both ends of the interval and waits for a nonzero span. Use 0.000000001 m as a comparison tolerance for this metre-scale double-precision example. After choosing a plane, apply its actual limits without relaxing them. The revised rows are a response to this observed disagreement.
