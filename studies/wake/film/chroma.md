# Is the pointer’s problem in the encoder or in the ink?

The [first print](plan.md) failed 12 of 234 planned comparisons. All 12 were the small windows over a vermilion surface in the last freeze. That is one pose, two methods, three samples from each hold and two editions. The most displaced crop was still at zero. A dark outline separates the marker from the scene, but saturated paint sits directly under high-frequency ink.

Preserve the pilot tables even if the web edition changes. For a cheap isolation test before recording again, use the two original 2D panels from the center of the freeze. Composite a dark disk behind each moving pointer at four opacities. Keep the scene, strokes and all text unchanged. Check that the stationary selection still draws on top. Also test four moving frames and a control panel where this layer never draws. Use an RGB match against each corresponding print. Report the amount of original art affected too. A fully hidden scene is a bad way to win this test.

1. Compare a 4:2:0 round trip to a 4:4:4 round trip without prediction or H.264. Then compare single H.264 frames in the same web pixel format at CRF 16, 19 and 21. Single frames will not predict inter-frame compression exactly.
2. Start with the lightest treatment that keeps each tested peak guide’s worst mean channel difference below 6 at CRF 19. Reject visibly occluded static sites, altered measurement positions or any change to the unmodified control. If that fails, inspect and record why.
3. Reserve the entire video at the new treatment for a second delivery check. Keep 60 frames per second, the 1920 × 1080 picture, all time samples and original tests. Aim for less than 30 MB per edition. Try a lower rate first if the flags permit it. If the final film still trips a check, preserve and explain the result. No encoder metric establishes that viewers prefer a design.

## Second design

None of the disks cleared the first hurdle. At 80% opacity the two [intra-frame checks](chroma.tsv) at CRF 19 still measured 7.36 and 7.64 in the worst channel. The disk also obscured the painted number. In the same crop with no disk, before H.264, switching the raw round trip from 4:4:4 to 4:2:0 moved B from 0.49 to 10.99. Adding bits after this conversion cannot restore the original edges.

Test an editorial choice suggested by a different question. Which **layer** needs color while the player looks for the active target? Preserve the full-color scene in Wake. In the marker shot of the film, try a faded color wash behind the controls, keep the lights and darks and draw the transaction and extra animation separately. Use 50%, 25% and 0% of the scene chroma, with the same colored marker. Also try a cool two-ink print with the scene reduced to grays and only half of each accent’s chroma. Retain two independent encodings of method, position in the pair and a letter. Score the pilot windows and keep evidence of the price paid in pixels away from the measurement. A changed color key is only an option for an illustration where that color carries no game state.

Measure distances against the full-color pilot too. A smaller error against a new original cannot mean better fidelity to the old image. Inspect the visual result at small size before choosing. The next check uses the same rules on the complete print and some fresh moving samples.

## A different test in motion

The 50% accent treatment cleared the CRF 19 single-frame threshold on both sides at the hold. The gray version scored 4.69 and 5.27. To give it a paper color we also tried a [two-color tint](tone.tsv). The corresponding numbers were 5.28 and 5.26. We preferred that print. It still exceeded the limit on some isolated moving frames.

The 28.4 MB full encodes passed all 234 old checks but flagged 26 of 52 new moving patches. Those patches sampled 13 frames with both methods and languages. The worst mean channel error there was 8.08. Freeze the art. Instead of spending more bits throughout, move some of the budget from the opening and closing water to the animated ink. Try x264 zone multipliers of 0.70 at frames 0–239 and 1680–1919 and 3.05 over frames 1320–1679. Keep the index of all 13 checks used for this decision. Inspect **every** output frame of the moving pointer next, holding out 257 timestamps from those 13. This is still the same one trajectory. Keep the below-30 MB aim and the registration and error checks. Compare the untouched chapters as well.
