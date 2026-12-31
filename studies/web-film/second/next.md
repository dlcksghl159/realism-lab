# The same setting does not fix both films

A control moves in three films of the [second compression comparison](README.md). At certain positions in one Windows WebKit build, asking for a frame by time can land near a different picture. We want a way to deliver each comparison for regular playback. Use the original data and [decoder checks](cues.py) for frame inspection.

### What we have already seen

We tried medium-preset H.264 without setting a B-frame limit, then limited the number of consecutive B-frames to one, then allowed none. We held the source, size, frame rate, forced keyframes, preset and CRF fixed within a film. The two desk tours use 22 and the hinge uses 18. We sought to twelve positions in a fresh browser and repeated three times with different condition orders. We aimed at the midpoint of a frame.

We count a missing marker or a bright center more than two pixels from its reference as a miss. Both hinge pointers must pass. These counts are per seek, including stops and repeated visits. The [current observation script](watch.mjs) reads the picture independently of the playhead. The initial script put a sentinel of −1 in the missing coordinate. We count these cases separately in the analysis.

| In 36 seeks per film | Default | One B | No B |
| --- | ---: | ---: | ---: |
| Hinge | 19 | 2 | 30 |
| Both desk tours, 72 seeks total | 20 | 40 | 51 |
| Total | 39 | 42 | 81 |

A single setting chosen by the lowest total would give both tours and the hinge the default. A decision **per film** would keep default for both tours and use one B for the hinge. Repeating the comparison on the very same seeks could flatter that choice.

### What we will try next

Keep the tours on default. We will inspect whether the hinge switch survives in the parts of the animation we did not seek to in that comparison. The offline row measurements have already covered all frames. The new part concerns the paused browser presentation. This is a follow-up on a single machine working on other things at the same time.

Use six positions from each of the two rising portions and twelve from the return stroke. Exclude all twelve old positions and intentional holds. Pair positions near opposite ends. Use this order, zero-based.

~~~text
25 201 30 196 34 189 39 185 43 179 51 176
92 169 97 166 101 161 105 156 109 151 115 147
~~~

Run each option once in each slot of the rotation on this machine again. Keep the same delay, resolution, decoder, marker rule, readout and controls. This time add the original film as a reference in a separate pass. Report whether both points actually appear. Inspect close landmarks and the number of whole frames between the requested and measured poses where possible.

If one B loses to default, ties or trades places across the three rounds, we will keep default unless another problem changes the choice. We will also check the chosen copy in Chromium and Firefox, and re-evaluate its images and clock. A lower error count here cannot guarantee a particular browser will draw the requested frame. Keep the frame-accurate reference separate.

This note follows the first local sweep. It precedes playback of the extra positions.
