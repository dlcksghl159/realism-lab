# Plan before running the camera

A game shows a button prompt at a crane hook. A cable and an optional status mark must stay clear. The prompt currently covers the hook. On one recorded approach, which replacement should the artist try? Assume we can request rectangles from a small archive of protected pixels. What would we ask for first if we could afford at most two requests?

This is an original finite example. It tests a way of choosing evidence. No participant, gameplay success, GPU timing or defect frequency is implied.

## Make a capture

- Use three views at a 160 × 90 pixel resolution. Let (80, 45) be the principal point, +X right, +Y down and +Z forward. Project with focal length 64. Use the three camera-space hook locations (−24, 0, 96), (0, −5, 80) and (16, −8, 64). Register the projected integer hook positions exactly before comparing pixels.
- Choose a starting heading from this ring of XY offsets in order, beginning at 0. Interpolate halfway to the next heading for the middle view and reach it at the last, wrapping around at the end. Add the offset and 16 units of Z to the hook to obtain the other endpoint of the visible cable segment. This is a construction of projected views. We impose no constraint on 3D cable length.

```text
(0,−16) (8,−14) (14,−8) (16,0) (14,8) (8,14)
(0,16) (−8,14) (−14,8) (−16,0) (−14,−8) (−8,−14)
```

- Use integer pixel centers relative to the hook. Protect any center within 1.5 px of the projected segment, including its ends. A small port or starboard indicator may also be active. It covers x = −7 or +7 respectively from y = 1 through 5 inclusive. Use each heading with no indicator, port and starboard to give 36 equally weighted cases. Combine the three protected masks by union. The expected cost criterion uses these weights only.
- Test opaque 5 × 3 prompts at the center, at (0, −5), (−5, 3) and (5, 3). Keep each placement for all views. Reject a placement if even one prompt pixel covers a protected pixel in any view. Record the losses. If no alternative passes in a case, admit “no room” as its only action. Include every case, even when several share the same answer.

## Spend the reads

Offer **every** nonempty integer rectangle inside x = −7 through +7 and y = −6 through +4. Return one byte per pixel of the registered union in row order, with no compression or object identity. Count actual bytes in these replies. Also count a packed request of four unsigned 16-bit values per rectangle. The primary comparison charges for both. Sweep the request cost from zero up through every change of choice. It might represent setup work in other units. We have no timings.

Allow a fixed set of one or two reads, or a first rectangle followed by at most one chosen from its result. Prepaid fixed reads always run together. Minimize mean total cost, requiring a correct action in every calibration case. Also check the worst branch under the packed format. Keep ties. For a worked path choose smaller area first, then top row, left edge, height and width. Apply this rule again for the follow-up. Prefer the upper slot, then left, then right if the evidence supports several.

Compare three stopping rules.

1. **Lead.** Every compatible case allows the same action. Other actions may also work. Ask whether a group can fail despite every pair sharing an action.
2. **Witness.** Read every pixel of at least one clear placement or witness an occupied pixel at each alternative. Unread pixels can take either value. Require this evidence for all calibration cases. Outside them, allow “unknown”.
3. **Name.** Try to distinguish all 36 cases. If some are identical in the archive, identify the distinct masks and retain the ambiguity.

Count calibration branches and breakpoints exactly. Compare the two-request choices with the best single rectangle and check a worked branch by reading the actual archive. Retain unfavorable ties, an ineffective probe or no change of first test.

## Check unfamiliar obstructions afterward

Freeze the worked lead and witness policies under the packed format before opening two challenges.

- Widen the cable by one pixel on either side, keeping everything else fixed.
- Add a single protected pixel at each of the 45 possible positions inside the three alternative badges in turn. Include duplicates, recording when the pixel already existed. These are scripted attempts, with a different denominator from the wider cable.

Keep a lead only on a known reading sequence. For a witness always require direct coverage. Permit a new first reading to resolve a case directly if the witness is already present. Otherwise a missing branch returns “unknown”. Count usable recommendations, rejected recommendations and unknowns separately. Do not tune the policies to these outcomes. Note how a developer could test a recommendation on the complete shot.

Report any follow-up experiments separately.

## Follow-up after opening both challenges

The fixed batch cost 17 bytes for a lead against 12 with a second request chosen later. Each of the eight cheapest lead trees had just one branch that needed a second test. The first witness returned 21 unknowns on wider cables. Before revising either comparison, add three checks.

1. Give the fixed batch the option to stop after its first result. It must still name its second rectangle in advance. Separate the benefit of stopping from the benefit of choosing a different test.
2. Require an answer for **every possible occupancy** within the same two requests. After the first, rule out a slot with any protected pixel. Stop if any slot is clear in full or every slot is blocked. Otherwise cover all remaining pixels of all unresolved slots with a single bounding rectangle. Choose the first read by cost over the original 36 cases. Test this rule on both challenges already seen.
3. Change the archive. Ask directly which slots are free. First return three flags in one byte, after inspecting 45 pixels. Then try sending one chosen action in one byte, checking top, left and right in that order and stopping at the first clear slot. Inspect pixels in row order and leave a blocked slot on its first protected pixel. Keep an eight-byte request in both. Report source reads as well as packet lengths, including the worst case. Neither endpoint belongs to the original menu.

These comparisons use the results above. The challenges are no longer unseen.

## Check the recorder itself

The original per-frame counts for 01N show a collision only on the first frame. As a final control, give the preferred dot, witness, complete and local policies **only the middle frame**, keeping the true requirement across all three frames. Report wrong suggestions as well as missing answers. This deliberately breaks the recording contract and uses known captures.
