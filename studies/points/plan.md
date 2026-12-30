# Which socket answered?

This was our test plan before computing the images or scores. It is an internal design record, without an external registration service. [Reading and selection](reading.md) · [Results](README.md)

## Choice

A distant control on a model railway can light its left or right socket. If a renderer replaces the pair with one larger point, can a player still get a different picture for each state? We can test whether the pictures differ, which socket changes and what the simplification costs. Deciding whether a person can read them needs a separate trial.

The [outside search](../horizon/matrix.md) put both head tracking and point scenes on a small shortlist. We can produce a scene with an exact answer and move a virtual camera on demand. We cannot establish a headset's tracking loss, a comfortable fallback or recovery latency with this model. Inside the graphics question, we also considered sorting translucent points during rotation. We chose to isolate a change of detail first, using disjoint emitters to eliminate sorting as a cause. A useful result has to go beyond [screen footprint](../../skills/realism-lab/references/build.md) and [choosing a visible object](../../skills/realism-lab/references/visible.md).

## Set the cases before choosing a winner

- Draw nine pairs of stationary Gaussian lights on a dark rack. Only the central pair carries game state. Use two separate points as its reference. For the approximation, merge each pair at its midpoint, use the second moment for the width and preserve total unoccluded light. Change only emissive intensity between the left, right and unlit states. Hold the camera, mask and detail choices identical in each comparison.
- Use linear gray values. Integrate the rectangularly truncated profiles over pixels and encode the final result to 8-bit sRGB gray. No history, exposure change, opacity sorting, temporal jitter or reconstruction training.
- Use a 128 × 72 crop and a focal length of 128 pixels. Move away from 3 to 12 m, pass sideways, then come back. In 2D, use the same center scale and pan on one plane. In perspective, stagger the surrounding rows in depth. Repeat 193 poses at eight fixed subpixel offsets. Repeat both routes with a foreground mask, a stationary two-pixel strip on the 2D display and a 10 cm post two meters in front of the target in perspective.
- Use 18 points inside 6 m. At and beyond 6 m allow nine parents plus either two or six extra slots. Replace a parent with both its children for one extra slot. Compare a largest projected separation rule, the least squared image error over the left and right states, and the same optimization with the center pair kept separate. Hold the slot count equal. Also test one compressed slot per pair with no extra slots.
- Compare the coarsest representation with an alternate single point driven only by the selected socket. Drop the unlit socket detail in this alternative. Try clipping that point at the same foreground, then deliberately draw it over the foreground. Swap the two controls as a negative test. Challenge a one-light assumption by requesting both.
- Record the summed squared image error over both states, the number of point records and the pixel rectangles visited. Check that different pairs never share an image pixel in the optimization. Verify a subset of choices by enumerating all legal cuts. The optimum is an offline comparison. Exclude the search itself from the count of drawing work and make no speed prediction.

## What could change our conclusion?

Count a loss when the original left and right outputs differ in at least one code value and the candidate outputs are identical. Also check stronger reference cutoffs of 4, 8, 16 and 32 code values. Count separately when the reference cannot distinguish the sockets. Keep the longest consecutive loss in each run. Compare a switch at frame 96 with a control that does not switch, including the return toward the rack. Check each fully hidden lamp against its own unlit frame for leaked light.

A large response can be on the wrong side. Compare the signed left-minus-right image to the reference at the same pose. Check conservation of combined light on a clear view. On a separate stationary sweep, test 64 horizontal alignments at 8 and 16 m, repeat with the right lamp's increment halved, and try an eight-step image blend. Unequal brightness could preserve a difference in a single parent. A tiny pair could already be indistinguishable before any merging.

Expect image quality and state preservation to disagree in at least one view. A reserved pair pays for itself only if the full reference contains useful evidence, a cheaper representation misses it, and the cost elsewhere is acceptable to the game. Finding no such case would argue against reserving a slot here. A single point earns a trial only for a game that can give up the inactive socket detail, guarantee exclusivity and enforce the intended occlusion rule.
