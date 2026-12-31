# What can a shadow show after lift?

**Keep the spool seated for the first three pictures.** In B, move the broad cast shadow to its position for a 12 mm lift. Leave the narrow contact shadow under the foot. In C, remove that rim too. Only in D should the spool itself rise.

![Four height tests in each view. From A to C the cast shifts and the dark rim disappears while the spool stays put. In D the side view reveals the lifted base.](heights.png)

**C and D match byte for byte in the overhead view**, at both sizes. Giving a seated spool the wrong shadow heights produced the same picture as a 12 mm lift. In the oblique phone view, C and D changed 2,418 pixels at our cutoff. None fell on the patch of table exposed in every pose.

For an art review, check where each shadow gets its height. Keep B beside the intended picture as a deliberate mistake. If the question concerns clearance during the carry, try two heights *after* the rim disappears. For seating, look closely at the last few millimetres and cover the place a player might touch.

## Which pixels change?

We centered a 24 mm foot over the left inlay, 42 mm left of the origin. We counted a pixel when any red, green or blue channel changed by **12 or more steps out of 255**. This is an editing cutoff. We also retained every one-step change.

For shadow comparisons we used the **shared tabletop**. We drew the empty desk, then the spool with both shadows off at 0, 3 and 12 mm over the left stand. A pixel had to match the empty desk exactly in all three pictures to qualify. This leaves out much of the mixed edge around the foot. A coincidental color match could slip through. For turns we used the entire image because the mark rides on the spool.

| Board and view | Rim on table | Cast on table | Marked turn in image |
| --- | ---: | ---: | ---: |
| 288 × 216 overhead | 183 | 1,217 | 220 |
| 288 × 216 oblique | 67 | 715 | 406 |
| 960 × 600 overhead | 2,324 | 13,619 | 2,291 |
| 960 × 600 oblique | 777 | 6,838 | 5,055 |

- **Rim.** Disable the cast. Compare the seated spool with a lift to 3 mm, then with a lift to 12 mm. Both comparisons produced the same change at every shared tabletop pixel as toggling just the rim at the seat. At either raised height, toggling the rim changed zero pixels in the whole image. Both renderers fade it to zero by 3 mm.
- **Cast.** Pin the spool at the seat and supply 3 mm, then 12 mm to both shadows. The rim is gone in both pictures. Compare with actually raising the spool to those two heights. The largest channel change matched exactly at each shared tabletop pixel. The oblique picture also changed on the body. Even with both shadows disabled, the oblique lift from 3 to 12 mm changed 2,126 phone pixels.
- **Turn.** Keep both shadows on. Compare 0° with 35° around the center. Repeating the seated frame and turning an unmarked spool each changed zero pixels. Both renderers deliberately ignore yaw in unmarked mode.

Both drawings move the cast footprint 6.48 mm right and 3.24 mm toward the near edge for the 9 mm lift from 3 to 12. Softness and opacity also change. The [overhead](../../../web/spool/flat/reel.mjs) and [oblique](../../../web/spool/volume/cues.mjs) renderers shade and sample that footprint differently. Compare each view against itself. These counts measure image area.

## Cover the cap

The two viewports were 320 × 568 and 1024 × 768, both at 1×. We placed an opaque 48 px disk over the projected hole in the seated cap. Pixel centers on or inside the disk were hidden. We chose this simple shape to try a fingertip obstruction. The illustrations enlarge the original small-board pixels threefold.

![An opaque circle covers the cap. The overhead rim disappears at the selected cutoff. Both cast changes extend beyond the disk. The oblique turn leaves scattered changes on the wound thread.](cover.png)

| Phone comparison | Centered | 6 px left | Centered at 4 | Centered at 32 |
| --- | ---: | ---: | ---: | ---: |
| Overhead rim | 0 | 84 | 134 | 0 |
| Overhead cast | 1,207 | 1,213 | 2,367 | 556 |
| Overhead turn | 0 | 28 | 0 | 0 |
| Oblique rim | 67 | 67 | 135 | 29 |
| Oblique cast | 715 | 715 | 1,131 | 159 |
| Oblique turn | 213 | 228 | 659 | 11 |

The first two columns use a cutoff of 12. Sliding the disk six pixels left exposes 84 overhead rim pixels at that cutoff. With the disk centered, a cutoff of four steps admits 134. The claim that the cover hid the rim depends on both choices.

**A changed pixel can come from the thread.** The centered disk covers the red tie at both angles. The painted tie is clipped within 19.71 px of the hole. All projected corners of the 3D tie fell within 20.28 px. Adding the tie at 0° changed zero uncovered pixels. Yet the marked oblique turn left 213 changes outside the disk. The [oblique renderer](../../../web/spool/volume/room.mjs) turns the wound body with its tie. The [overhead renderer](../../../web/spool/flat/reel.mjs) turns just the tie.

### What still needs a viewer?

Where would someone place the bottom of the spool in C? Could they tell the direction of the covered turn? Those judgments need the ordinary pictures at play size, with labels and highlights removed. We measured static images. Perceived contact, weight and the usefulness of a cue during a gesture remain open.

## Recheck the pictures

From the repository root, Python 3.10 or newer can check the saved evidence offline without changing files.

```sh
python -B -S studies/spool/paint/check.py
```

The [pose list](poses.json) gives millimetres and degrees. The [counts](counts.tsv) include the conflicting shadows in both directions. In `wrongRim`, the lifted spool keeps a false contact shadow. In `split`, the seated spool keeps its rim and receives a displaced cast. Columns containing `table` use the fixed, unturned mask throughout. Use the whole-image columns for yaw.

[delta.png](delta.png) stores the largest absolute RGB change at every compared pixel in lossless grayscale. Read each band in pair order from left to right. [proof.json](proof.json) lists its first row, columns and the digest of each **full** difference image. The recorder rejects nonzero changes outside the saved squares. The checker restores those margins, verifies source and file hashes, recounts the pixels and checks both illustrations against the differences. It uses the recorded pixels for this pass.

To render again, use the project’s existing Node environment with esbuild, Three.js r180 and Playwright Chromium. [capture.mjs](capture.mjs) bundles the two source modules in memory, opens one offline browser and reads the opaque frames directly. The capture used Chromium 145.0.7632.6 on Windows with software Canvas and SwiftShader. Browser builds, rasterization and system fonts can change exact file matches.

```sh
node studies/spool/paint/capture.mjs --summary
node studies/spool/paint/capture.mjs
```

The first command prints measurements. The second compares newly rendered files in memory. Add `--record` only to replace the saved captures during an intentional update, then review the article and rerun the offline check.
