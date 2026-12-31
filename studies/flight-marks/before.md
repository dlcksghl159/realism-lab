# When should the glove close?

A plum felt ball with a cream seam flies toward a gold glove. Catch it when the **first felt touches the gate**. Can the artist replace the back of the ball with strokes and still leave a usable clock? A trail could reveal how far the ball came during a brief glimpse. After a rebound the same ink could point ahead of the ball.

This plan precedes scoring. [The evidence](search.md) suggests three separate questions. Which drawing looks faster? Which supports an accurate press? What information survives in the pixels? Only the third has an answer in this bench test.

## Give two throws the same last pose

Use a ball of radius one. The gate is the plane `X = 0`. Work toward the right, then mirror the whole scene. Let `a` be seconds **before** the last visible pose. At that pose the gap is `s` radii. The incoming speed along X is `v` radii per second. A rebound happened `b` seconds ago, or take `b = ∞` for a straight throw.

```text
g(a) = s + v [min(a,b) − 0.75 max(a−b,0)]
X = −1 − g(a)        Y = 0
time left = s / v
```

Continue at the incoming velocity after the glimpse. The shutter hides ball and strokes together. The contact time, camera, glove, unrotated seam, background and input window stay the same across drawings. The scorer alone knows `s, v, b`. Give the reader the camera, gate, radius, ramp, palette and sample ages. Keep every throw independent.

- **Flat.** Orthographic disc, 24 pixels per radius. Its horizontal limits are `L = −24(g+2)` and `R = −24g`, relative to the gate.
- **Depth.** Pinhole camera at the origin looking along +Z. A sphere approaches on `Z = 20 + 1.5g` with focal length `f = 480` pixels. Horizontal tangents give `L,R = f (XZ ∓ √(X²+Z²−1))/(Z²−1)`. The vertical half span is `h = f/√(Z²−1)`. The projected ellipse has horizontal center `(L+R)/2` and half span `(R−L)/2`. In both views contact puts R at zero. Check this independently.

## Draw the same flight six ways

Use a 640 × 360 stage and a gate three quarters across it. Also halve all dimensions and pixel lengths. Align the equator to a row of pixel centers. Shift the gate and scene together by 0, ¼, ½ and ¾ of a final pixel. Sample pixel centers with inclusive boundaries, opaque colors and no smoothing. Keep the felt and seam distinguishable as one group from the warm strokes and scenery. Measure visible colors after compositing. Decorative seams never cut holes. Count a stroke as missing if none of its pixels survive outside the uncut silhouette.

1. **Bare** keeps the full ball.
2. **Two** draws two strokes behind it at heights `±0.5h`.
3. **Five** adds heights `0, ±0.25h`. Each stroke is `0.12h` thick in both versions.
4. **Cut** uses Five and replaces the rear 30% of the ball’s width with the exposed strokes. Rear follows current travel. The pose at the bounce faces the glove.
5. **Solid** fills Five’s outer envelope behind the intact ball. This controls extent and changes the amount of ink.
6. **Reset** uses Five and discards everything before the last rebound once it happens.

Use the current `h` for all heights (24 at full size in Flat). From each pose sweep the horizontal limits over the previous 100 ms, including the endpoints and any intervening turn. Draw strokes across that span, then the retained ball on top. This is an ideal time history, independent of the number of frames drawn. The shutter blocks the view while history keeps accumulating. It models a whole layer hidden and revealed together. A physical post could hide only part of the drawing.

## Read the last glimpse without seeing the answer

Cross both views, sizes, directions and all four shifts with `s = 2.5, 4` and `v = 10, 18`. Use straight throws and turns 20 or 65 ms ago. Use all frames aged 0 through 120 ms at 30, 60 and 120 Hz, counting back from age zero. Also use the uneven ages `0, 50, 67, 83, 117` ms. Repeat with an earlier cover leaving only the last 40 ms available. Reserve `s = 3.25`, speeds 12 and 16, 24 Hz, and a straight path or a turn 45 ms ago for a separate run using the same drawings and rules. Report the separate run without tuning. Keep duplicate readings together when counting distinct images.

**Check the picture first.** Compare the last visible outline to Bare. Count lost felt pixels, maximum advance of any ink beyond the gate-facing felt edge, and visible stroke rows outside the uncut silhouette. Compare the complete last images of each slow and fast pair. If two are identical and their ±25 ms catch windows are disjoint, no reader of that single frame can hit both with the same press. A difference of one pixel proves only that the images differ.

**Recover the gap.** Read the gate-facing felt edge on the equator. Its last covered pixel and the next center bracket the boundary. Invert both ends and keep the sorted gap interval. Undo mirroring and scale first. In Flat use `g = −R/24`. In Depth set `u = R/f` and use

```text
g = (√(1+u²) − 1 − 20u) / (1 + 1.5u)
```

For a rear boundary use `−L/24 − 2` or substitute `L/f` for u and negate the square root. Verify both inverses against continuous tangencies. They apply to a full sphere. A cut on the gate side can break that assumption.

**Compare three clocks.** Each outputs a proposed time from the last pose, in milliseconds. None may see a future sample, a list of allowed speeds or a turn flag.

- **Fit** uses ordinary least squares on all midpoint gaps against age. Divide fitted present gap by fitted speed. Abstain on fewer than two ages, nonpositive speed or negative present gap.
- **Rim** uses the longest consecutive history ending now compatible with a nonnegative present gap and positive constant speed. For every pair of ages `aᵢ < aⱼ` with gap bounds `[lᵢ,hᵢ]`, intersect speed limits `[(lⱼ−hᵢ)/(aⱼ−aᵢ), (hⱼ−lᵢ)/(aⱼ−aᵢ)]`. Intersect repeated ages first. At speed V the possible present gaps lie between `max(0, max(lᵢ−Vaᵢ))` and `min(hᵢ−Vaᵢ)`. Require a nonempty interval. The earliest arrival uses the lower gap at the fastest speed, the latest uses the upper gap at the slowest speed. Give a single pose the full range from zero to infinity. Treat touching intervals as overlapping, allowing 10⁻⁹ in calculations at the boundary. Use the midpoint of a bounded range. Abstain on an unbounded range.
- **Rim and ink** starts with Rim. On a marked ball, bracket the rear limit between the farthest ink pixel behind the body and its outward neighbor. Treat that edge as the rear tangent 100 ms ago. Use it only if the mark extends behind the felt, no stroke extends ahead of the felt and the added constraint fits the entire retained history. Otherwise keep Rim. Count each reason for falling back. A turn or reset can shorten the apparent history even when it passes these checks.

## Decide before looking

A catch falls within ±25 ms, inclusive. This is an example game window. Repeat at ±15 and ±40 ms. Count abstentions as misses. Report catches per scheduled throw, abstentions, mean signed error (positive is late), mean absolute error and population standard deviation of finite errors. Also show paired differences where both answer. For interval methods count both the bounded ranges narrow enough to fit inside the window and how often their proposed press still misses. Check actual inclusion of truth separately. Any straight Bare interval excluding truth calls for an implementation review.

Compare Five with Rim and ink against **both** Bare clocks (Fit and Rim) on brief straight glimpses. Spend a timing trial on its extra history if it gains at least five catches per hundred against each in each view, in both runs, and loses at most two per hundred on full straight views. For wider use require the same two-point loss limit against Bare Rim for each rebound age, view and glimpse length. These are production budgets. Show the actual margins, including ties. Report Two, Cut, Solid and Reset separately against Five and Bare. Preserve the original decision even if an alternative wins. Pool matched throws equally in each comparison. Break out size and schedule, including cases where the earlier cover leaves one pose. Mirror and alignment repeats measure sensitivity. They supply no independent player evidence.

## A later local trial

Keep names, predictions, variant labels and scores hidden. The marks themselves are visible. Practice the meaning of first touch on distinct throws, then shuffle matched throws in balanced orders with varied starts, directions and speeds. Include visible and hidden finishes. One press closes the glove. Keep the same device and record actual presentation gaps and press times on one clock. Count missed presses and interruptions separately. Compare signed error, absolute error, within-person spread and catch rate by person and finish. A faster-looking variant that reduces catch rates stays out of the timing cue until a new comparison resolves the loss.

In a separate block show matched pairs in both orders. Ask which looks faster, allowing a tie. Ask which drawing to keep separately. Include equal drawings and genuinely different speeds. Earlier presses might correct a late habit. A speed vote cannot settle either accuracy or preference. No participant records are needed for the pixel study.
