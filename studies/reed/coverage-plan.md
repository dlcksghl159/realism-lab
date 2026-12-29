# When a hidden piece covers the feathers

The landing at 9.741 s exposed an unbroken brown patch under the near wing. The first 40 × 14 grid on each wing bridges the space behind overlapping vanes. Its depth was winning in front of some of the intended feathers. Removing the grid exposed the brown fan in that view. Other poses might need the bridge.

Compare the original, deletion, and a view-depth adjustment of 1, 2, 4, 6 and 10 mm for only that grid. Fade the adjustment out at rest. Preserve the projected x and y. Inspect both the ordinary view and shadow behavior. A depth adjustment is a rendering priority. It changes what is drawn without correcting the original surface.

- Use the animated model at rest, initial extension, near takeoff, before entry, ascent, flight, approach, first contact and settling. Draw it from several fixed directions looking at its center. Hold the projection and pose fixed in each comparison. Use an isolated camera for full coverage. Keep the regular feather cutouts. Draw other opaque parts for occlusion.
- Record visible wing area, exposed bridge area and loss of total bird silhouette relative to the original. Separate replacement by real wing surfaces from replacement by another body part. Mark the pixels that would become background without the bridge. A small region hidden in projection is different from an actual new hole.
- Prefer a smaller adjustment once most of the avoidable coverage is gone. Inspect a close-up and the moving view for remaining patches and artifacts. A variant that exposes a different body part can be wrong. Check continuity through the folded pose and note which version produced the original cadence data.

## Follow-up after the first depth sweep

At 6 mm another wing surface won 99,067 samples and a non-wing surface won 418 others. At most 31 of the latter occurred in one frame. Test the guess that the latter are concentrated near the shoulder. Taper a 6 mm adjustment from zero at the shoulder to full depth after 10, 20, 30, 40 or 50 mm along the inner grid. Compare against the untapered 6 mm setting on the initial views. Check a second set of poses and directions between samples, including staggered times just before touchdown. Retain a taper only if it removes at least half the non-wing substitutions while keeping at least 95% of the wing substitutions on both sets. This is a local art decision.

Hold the visible depth treatment fixed and change just what the shadow camera sees. Compare identical orthographic depth renders, then the same regular views with and without the shadow change. Look at the largest difference for objectionable leaks. Check the treatment at half mesh detail too.
