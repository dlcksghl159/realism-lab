# Before running the screens

30 December 2026. We have read the [sources and the local overlap check](route.md) and worked out the binary example on paper. We have not measured it. This is an internal plan. The parity construction deliberately makes a failure possible.

## The decision

A designer wants three overlapping sheets to suggest half opacity with opaque pixels and holes. The first two apply regular screen-space masks. A paper moth sits behind them, with its own checker attached to the artwork. Its pigment should contribute one eighth of the original area through the other sheets. Compare a **two-texel** rear check with a **three-texel** one. The primary change is the side of a square in that checker. Keep the foreground patterns, backing, order, support, camera samples and sampling rule fixed. Include **one texel** as a control.

A possible preference is three if the whole-panel contribution stays near the target while the camera moves. Challenge it with a small detail, an offset crop, movement in a different direction and a change in distance. Keep the worse cases. An acceptable whole-panel result could lose a small accent. A partially transparent layer and two alternate drawings of the same opaque object need different overlaps.

## A regular patch

At integer screen pixel (x,y), the front mask is parity of floor(x/2). The middle mask uses y in place of x. The rear mask is parity of floor((x+u)/p) + floor((y+v)/p), with cell side p and registration (u,v). A one keeps that sample. All ranks are fixed for a given pose. Capture all three binary votes **before** depth rejection. Resolve by nearest surviving layer over an opaque backing.

- Count the eight joint states on a 12 × 12 patch at every integer u,v from 0 through 11. Check the three solo shares against 1/2, all three pair intersections against 1/4 and the visible rear and backing shares against 1/8. Compare against a continuous half-alpha over calculation. Include a two-layer control with identical, independent and complementary masks.
- For each p, report the mean absolute deviation of the visible rear share from 1/8 in percentage points. Weight registrations equally. Also count missing rear contributions and the worst deviation. Compare 4 × 4, 8 × 8 and 12 × 12 patches at the same origin. Repeat over **all** 12 × 12 possible crop origins in the periodic pattern. Every crop has an integer target count. Keep this local question separate from the area of a whole panel.
- Trace 12 successive horizontal displacements at v = 0 with one-pixel steps. Also test two-pixel steps starting at u = 0 or 1. Keep the signed sequence, its average, peak jump and mean absolute error. Use consecutive observations without a closing step. These are positions, with no timing or visibility threshold implied.
- A two-cell checker at zero relative offset is the parity of the first two masks. It can vanish exactly where both sheets are open. We expect all pairs to pass despite this. With three-cell checks, a six-pixel translation flips a foreground mask and preserves the rear one. The whole patch may pass at every phase while small patches still miss. Cropping at arbitrary origins may remove an apparent advantage. A one-cell pattern can alias badly when minified. Check these predictions.

## Transfer outside the periodic patch

Fix an original 168 × 96 binary moth cutout before measuring. Use a 240 × 160 frame. Apply the same three checker pitches in the cutout. Retain only pixels whose centers fall on its painted support **before** any of the three votes. A blocked pixel still counts. Inspect the 2D sprite at 12 horizontal and 12 vertical integer shifts, including the view at rest in both traces.

For a fresh geometric challenge, put that same drawing on a perspective card. Set focal length to 240 pixels, centered in the frame. Keep its center on the world Z axis at depths 240, 360, 480 and 720 in units of one source texel. Use yaw with (cosine, sine) equal to (1,0), (4/5,3/5) or (4/5,−3/5). Move the camera horizontally by 0 through 11.5 texels at half-texel intervals. Front and middle sheets cover the entire frame at fixed screen addresses. Use point samples, floor to a texel address and reject out-of-bounds addresses. Require the straight, depth-240 projection at integer offsets to reproduce the horizontal sprite trace. Check corner bounds. No case selection by outcome.

Record signed departures, absolute errors, largest jumps, zero counts and the difference between the actual rear share and what lower-order tests predict. Separate solo, pair and three-way terms. Count a tie exactly on the regular grid and within 0.000001 percentage points on an averaged comparison. Show signs and magnitudes. Do not interpret adjacent poses as independent statistical trials.

These are single-sample CPU drawings. No physical ink, depth ties, engine capture, filtering, temporal accumulation, multisampling, performance test or human outcome. An exact area match can preserve the wrong pixels.
