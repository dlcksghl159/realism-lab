# The camera test that cannot see depth

[Research decisions](reading.md) · [The object](../shade/) · [What we want to know](../origins/)

The painter wants the buds to stay attached to a folding lantern. A producer suggests replacing the mesh with an image on one fixed plane. The artist can supply a new image for **every instant** of the same animation. The first camera, any zooms from it and pans around its center look convincing. What single change to the test could make the two approaches disagree? When does even a perfect record of the depths in that view fall short?

## Known before the run

This follows the completed Mulberry render. We have seen the five shots and know the construction. We have **not** tested these alternate representations. A ray through an eye can hit two different depths. We expect a pan about that eye to keep the two hits in the same place on screen. We expect sideways motion to change that. We have not yet selected a distance from the results.

This is a geometry test for this prop. An image can be excellent for a game with the right viewpoint restrictions. We also want an honest way to ask which looks or plays better without deciding on the viewer's behalf.

## Fixed comparison

Use the exact rings from the cylindrical [profile](../../web/shade/profile.mjs), with circular chords, at 0°, 29° and 58° of compression and zero yaw. Omit the room, wrinkles, ties, lighting, caps, motion blur, anti-aliasing and texture sampling. An opaque two-sided strip ends at each open rim. Coordinates in mm, X right, Y up, positive Z toward a camera looking down negative Z. Use a pinhole, 960 × 600 reference pixels, central principal point, eye (0, 0, 700), focal length 960 pixels.

- Take samples at material azimuths −120° to +120° every 3° and two sites at one-quarter and three-quarters along every half band. Keep a separate record for the eight painted centers at x,y in design units from [the brush drawing](../../web/shade/petals.mjs). They are the six buds and two large flowers in `branch`. The painting wraps at x = ±1024 and runs from y = 0 to 1024. Do not count the sample grid as screen area.
- For each source-visible point store its intersection with a plane at world z = 100 on that eye ray. Keep the card fixed in the world for the new shot. A second card can use one best depth in **reciprocal camera distance** midway between the nearest and farthest source samples. Compute it separately in each pose using the dense grid only. An optimistic third option records exact depth at every visible point but no other layers.
- Change only the focal length to 720 and 1200. Also turn the lens left and right by 10° from the original eye without translating it. As positive challenges, translate the eye horizontally by ±1, 2, 4, 8, 16, 32, 64 and 128 mm with parallel axes. Use the original focal length. Retain the original shot as a control.
- Intersect sight lines with all the conical bands. Mark when a previously hidden point becomes visible, when a previously visible one should disappear and when the framing changes. Compare projected coordinates of points that truly belong in both views. Do not silently drop a misplaced point just because its prediction falls outside the picture.

## Decide

At each baseline report the maximum Euclidean difference, its witness, the number displaced by more than **one reference pixel**, the count of newly required points missing from the source and the count lost to occlusion. Report framing separately. Cross-check the perspective calculation with the change in inverse depth under horizontal translation. For the dense grid, find the smallest offered distance at which **both signs and all three poses** have at least one common visible point over budget for both one-plane methods. A missing or extra visible point alone does not count toward that distance.

If a control shifts the stored point more than 0.000001 pixel, resolve it before using the results. If no distance qualifies, say so. Keep the single-depth reconstruction only as a possible solution to common-point correspondence. Recommend obtaining another layer or drawing the surface wherever a newly visible witness is missing. Check for this even when the single-plane error stays under budget. For the counts, in-frame means both coordinates lie in the half-open image rectangle. A sight line is unoccluded if it has no earlier hit on the paper. Count a newly required point when it is in both frusta, is occluded in the source, and is clear at the new eye. Count occlusion losses in the other direction. Framing counts compare inclusion in the two frusta regardless of occlusion. Report any second point entering the view from beyond the original frame separately. Visibility is tested on the full surface, independent of a point’s facing.

The budget is an art constraint for investigation. It has no status as a perceptual threshold.

## Reserve

After saving the first results, evaluate a closer shot with eye (0, 75, 360), focal length 416 pixels, the tapered shade turned 24° and the same three poses, pans, zoom ratios and displacements. This matches front-plane magnification at world z = 100. Check the baseline chosen in the first test without tuning it. Then test the independent timestamps of all 480 film frames with the actual animated angle and turn but the original laboratory eye. Record misses in the painted centers even if the dense grid always catches an error. A different eye in the laboratory cannot establish an error in the film.

## Questions for a viewer

Prepare an optional masked demonstration. Keep both approaches aligned at the start, with the same paper, light and timing. Separate a fixed replay from the ability to move the camera. Ask about a visible change, the motion of a particular mark and personal preference separately. Include a same-renderer comparison. Track order and repeated visits. Allow unsure and stopping. Reveal the methods only after choosing to look. Keep answers local and voluntary. Verify the harness with scripted sessions only. Do not infer whether a person will recognize the difference or prefer a presentation from engineering checks.
