# Can the flag leave the shot?

Turning on the guides in a narrow layout let us see the controls on top of the very tip we wanted to compare. A run through the 3D projection turned up a second problem. Some poses missed the frame even on desktop.

## Pilot and choice before the wider sweep

A single surface normal sets the tilt in the pilot. A tall mast turns a small change in angle into a large displacement. When a sharp crest goes by, the root of the flag moves fast enough that the tip can leave the top of the frame. The center height can be accurate at the same time.

We screened seven water and simulation settings on the same 1,030 × 726 view, over 480 playback times. The tightest clearance at any of the seven pennant points was **−158 px**. A circular set of four support samples at radius 0.32 m, keeping 32% of the slope, brought this to −37 px with the same strand settings. We tried four, six and eight probes, radii between 0.32 and 0.40 m, tilt gains, drag and compliance. We kept a four-point fit at radius 0.37 m with gain 0.34, drag 15 per second and compliance 0.0004 m/N. This gave +29 px on that pilot. These are choices for a short illustrated ribbon on this buoy.

## Check on additional cases

Keep the pilot available as a counterfactual. Compare it to the four-probe fit on its own, then the combined presentation. The center follows the same height in all three. Include rates above and below the default, crossing seas, both water height methods, both step orders for the flag and distinct travel rates for the camera. Record the side and perspective projections. Separate out-of-frame points from obstruction by controls. Do not give credit for hiding a broken frame by clipping the path.

Use a second set of steepnesses and sample phases from the middle of a playback step. Check the central line and a small margin for the cloth itself. Test at least one narrow phone, one tall laptop stage and a wide view. Look at the cost to visible detail as well as how often the flag fits. Test the default framing. Extreme user zoom is an intentional close-up. No counts estimate viewer attention, physical plausibility or the likelihood of a pose in a game.

## Results

For each version we projected 73,920 poses into eight views. The [capture](framing.tsv) separates a centerline crossing the frame, a width allowance extending outside it and a possible overlap with the control area. The three counts can overlap. Each column counts views out of 591,360. A negative clearance means a center point left the frame.

| Cumulative change | Center outside | Width outside | Near controls | Least center clearance | Longest strand |
| --- | ---: | ---: | ---: | ---: | ---: |
| Single slope | 13,531 | 17,606 | 131,299 | −173.51 px | 1.3637 m |
| Fit across the support | 994 | 2,842 | 132,677 | −25.67 px | 1.1228 m |
| Tune motion | 68 | 364 | 136,038 | −9.60 px | 1.1274 m |
| Change framing and move small controls down | 0 | 0 | 0 | 22.73 px | 1.1274 m |
| Also [give the pin its own clock](history.md) | 0 | 0 | 0 | 19.09 px | 1.1274 m |

The smaller swing actually **increased** the number of views inside the control envelope. All 136,038 of those views came from the 320 × 285 stage, while the 68 lost centers all came from the 550 × 736 perspective. Address those as different problems. The control test includes the gaps between buttons. Check the translation and tap areas on a real layout before moving the subject.

The tall view paid most for the change in framing. In perspective at 550 × 736, one meter up the mast averaged 232.01 px before the change and 196.21 px afterward. At 1,030 × 726 the same measure went from 300.92 to 300.48 px. Measure the smallest feature that still needs to read in the tighter layout before accepting a wider view.

Replay with `node studies/wake/framing.mjs` from the repository root. Use `--preview` to print a fresh table without requiring exact agreement. The [program](framing.mjs) tests two projections, four view sizes, seven compressions, two crossing angles and eleven trial settings at 240 half-step times for each take. Both clips share many poses. A circular allowance is a quick width check. The [next test](history.md) projects the actual mesh and varies a setting that the framing sweep left alone.
