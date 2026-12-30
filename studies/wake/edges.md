# What should the lightweight renderer buy back?

The [first six poses](appearance.tsv) suggested different priorities. Turning off multisampling changed the average channel by 0.71 on an eight-bit scale across the whole picture. Along the buoy outline it changed by 8.24. Removing the finish changed the lamp by 11.38. Keeping the cheaper geometry and buying back a little finishing work is a testable alternative.

## Before a second pass

Keep the lightweight mesh, texture shortcuts, unshadowed lighting and approximate reflection. Compare four ways to finish that path at 552 × 362. Keep the original path as the performance control and the full image as the appearance reference. Log time again inside the new randomized batches.

1. Keep the raw lightweight image.
2. Restore only the broad glow, lamp scatter, vignette and grade.
3. Add five samples for lens blur where the image is out of focus.
4. With the same five samples, also smooth abrupt local changes in the focused regions with four axial neighbors.

Use the original six images for diagnosis. Hold back six more positions, including a side view and a sharp crest. Track the silhouette, lamp and contact area, the overall difference and geometry membership. Also vary the time in two short sequences. Score changes in the residual at consecutive frames. A change can have a small mean error but shimmer from frame to frame.

For a **candidate on the measured software path**, keep the extra batch cost below 25% of its lightweight control. Ask for a smaller mean error at both the silhouette and the lamp on both sets of poses. Use the time series as a separate check. A different result for a fast GPU would justify a separate decision. Do not call an averaged pixel error visual equivalence. Hold execution conditions and model times fixed. A handheld device needs a real run.

The [SMAA paper by Jimenez and colleagues](https://graphics.unizar.es/papers/SMAA-Enhanced-Subpixel-Morphological-Antialiasing.pdf) motivated testing contrast and local context. Our four-neighbor trial is an original short filter. It has no pattern lookup, temporal history or subpixel coverage input. An absent feature cannot be recovered from a flat neighborhood.

## Check the release build

The median batch for five samples was about 20–22% more expensive than the raw lightweight option on SwiftShader in the first two runs. These used the same shuffle. The shadow surface of the pennant was still closed. Test the [corrected notch](notch.md) with the final pin clock, keeping the same 36 poses. Change the permutation seed from 806511 to 314159. Keep the full and small controls in both sweeps. Re-evaluate the original 25% rule separately in each run. Check the three paired ratios too. A choice near a boundary may depend on the summary or the machine. Keep a manual path to the raw lightweight version and the section regardless of those findings.
