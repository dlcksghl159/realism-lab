# When does a tree deserve a third dimension?

Farwater has six original conifer profiles. A pilot WebGL scene uses one cutout for the far slopes and three parallel cutouts with different depth ranges for the near islands. We have seen the scene and two tree contact sheets. We have not yet compared output masks to rotated branch geometry or timed the alternatives. The near treatment adds fill and triangles. Test whether it recovers any of the missing parallax.

## Fix the geometry first

Use the original six deterministic branch clouds from [the pinned generator](needles.py). Each source splat is a small sphere approximated by an orthographic disk. Compare fixed planes placed at the root and at depths −0.073, 0 and +0.073 tree heights. Partition the original points at depths ±0.036. Keep X and Y. For each view, project the same splat radii and compare the union of the disks to a fresh projection of the full points. This is a geometry test before atlas sampling, alpha testing, screen-space motion or filtering. It cannot measure runtime flicker.

- Diagnostic view at 0° and a small sweep at ±1°, ±2° and ±4°.
- Main lateral sweep at ±8°, ±12°, ±16° and ±20°.
- Stress views at ±30° and ±45°. No tuning on those results.

Rotate about the vertical axis through the trunk with the viewer at zero elevation in the reference view. Use a 352-pixel tree in a 176 × 384 frame with two samples in each dimension. Reuse the same high-resolution coverage to integrate down to 176-, 88- and 44-pixel trees. Check the 88-pixel scores again at twice the linear reference density. Record any contact with the outer image boundary.

## Decide

Use absolute coverage difference summed over the whole image and divided by the full reference ink. Report median and maximum across each sweep, per-size results, paired wins and losses, and worst-case signed area bias. Also compare the signed change in coverage to the reference change on consecutive yaw poses. Include reversals of the comparison under that motion metric. Use zero as an identity test. Do not compare adjacent frames across different trees or sizes.

Keep layers for the near islands only if their median main-sweep error improves by at least 15% at the 88- and 176-pixel sizes and their main-sweep median change error does not increase at either size. If the smaller crowns still benefit, report the opportunity cost of leaving them flat. Use actual views later to check memory, cutout overdraw and reflections. The choice may be narrowed after that check.

See [the previous mask study](../foliage/), [virtual botany](https://developer.nvidia.com/gpugems/gpugems2/part-i-geometric-complexity/chapter-1-toward-photorealism-virtual-botany) and [vegetation motion](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis). The comparison and thresholds are project choices.
