# When does an outline stop working?

Plan for a small art direction test in [Rooftop Post](../pixel/). The white delivery icon floats above the next mailbox. The yellow halo sometimes sits against a sky of similar value. Does a dark outline help, and can it fail when a capture is reduced?

## Capture

Run the existing automatic route at 120 Hz. At each fourth tick capture the next mailbox whenever the whole measurement region fits, from the right edge up to 32 art pixels ahead of the courier. Render the same tick at widths 224, 320 and 428, height 180. Keep the sky, glow, note artwork and player in every treatment. Change one variable in a study build.

- Leave the 9 × 6 envelope against its existing glow.
- Add the game's one-pixel dark border.
- Extend the same solid border to two pixels.

Keep the 320 view at tick 2,140 as the example, following the existing [postcard](../pixel/postcard.mjs). Reuse these coordinates across variants. Verify an unmodified game render matches the middle variant. Check that only the intended border pixels change.

## Compare

At each of the 30 four-connected edge segments of the envelope, compare the inner pixel against the adjacent outside pixel in the finished frame. Count ratios below 3 using sRGB relative luminance. This threshold is a sensitivity probe. An icon has meaning, shape, competing edges and context that a pair of colors cannot capture.

Also test a simulated reduction to half size. For all four integer alignments of a 2 × 2 box grid, take the block containing the inner pixel and the next block in the outward direction. Compare their mean linear luminances. Keep repeated samples on purpose. Each original edge segment has the same weight. Report counts separately by grid phase and width. This is one filter, with no browser or monitor model.

Predict fewer weak edges at the original scale with an outline and no added internal contrast from a second pixel there. At half size a one-pixel border may disappear into both neighboring samples or brighten if it straddles the icon and sky. Check how often two pixels help and how much additional area they cover. Inspect the shape at normal size before deciding. No inference about eye movements, recognition, player performance or a visual accessibility rating follows from this measurement.
