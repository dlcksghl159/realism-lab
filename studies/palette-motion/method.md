# Testing one patch in two coordinate systems

[Results and illustration](README.md) · [Initial plan](plan.md) · [Search after the reserve](follow-up.md) · [Motion follow-up](phase-plan.md)

## What to borrow

[Lucas Pope's mapping trials](https://dukope.com/devlogs/obra-dinn/tig-32/) examine a one-bit scene, including texture resampling and shifting an entire screen pattern. [Bénard and colleagues](https://graphics.cs.kuleuven.be/publications/BLVLDT10DNPCS/) describe competing goals for the appearance of a mark on the page and the motion of the scene. This suggested taking **both** measurements. A fixed pattern can score zero changes at the screen and switch every sample on a moving sprite.

The Japanese [Edge3 manual](https://edge3.takabosoft.com/manual/drawing/dithering/) gives artists controls for the main and secondary colors, coverage and offset with a repeating 4 × 4 pattern. Separate those decisions. Our smaller 2 × 2 tile gives a half-tone checker with just two distinct phases. Quarter coverage tests what breaks when the pattern changes.

## Make a match

The [board](bend.py) is 104 × 28 design texels. In a 256 × 144 image, let `(dx,dy)` be the projected center offset in pixels, `D` the center depth and `θ` the yaw. X goes right, Y down, depth away. At local point `(u,v)` the pinhole projection is

```text
z = D + u sin θ
x = 128 + (D dx + 168 u cos θ) / z
y =  72 + (D dy + 168 v) / z
```

Invert this at each pixel center. Keep orange paint between the chevrons. Index a repeating threshold by output pixel, floored local texel or output pixel minus the rounded projected center. For each tile origin, put the second ink where the rank in `[[0,2],[3,1]]` falls below its requested number of quarters.

[Match](measure.py) each painted pixel's local point to the pixel containing its new projection. Keep it only if the displayed destination also samples paint. Repeat in reverse. A stationary-screen match uses one screen address in both frames. Edges, labels and newly exposed background are outside these comparisons.

The bend has 152,593 directed paint matches and 47,111 overlapping all-paint windows before the four phase offsets. Counts are weights. Neighboring windows, reverse matches and phases share samples. In [the chart](chart.py) all 699 surviving pairs map back exactly, so each appears once in the count. The crops start at x = 101 and 99, y = 56. The bars give each transition's switch fraction. The overall rate weights transitions by their match counts.

## Spend a shade budget

Decode [sRGB](https://www.w3.org/TR/css-color-4/#color-conversion-code) to linear channels on 0–1. Use root mean square across channels. Let `S` be that distance between two inks. With switch fraction `r` the RGB jump is `100 S √r`. This measures a change in linear RGB. Perceived differences need another test.

For shade error, average each complete 4 × 4 window, then pool squared differences from the target across windows, channels and four origin offsets. Report the square root in units of the original pair's distance divided by 16. One such dot equals 0.02566 on this scale. In a stopped view all jumps vanish. In a one-pixel pan the surface pattern follows the sprite. At half scale every screen sample can land on one parity. Surface still has zero switches while the original pair misses by **eight dots**.

## Try a new shade

At a quarter of the original ramp the previously selected pair cannot meet the one-dot budget even using its closest solid endpoint. The [follow-up search](search.py) tests 32 solids and all 496 pairs at three ratios and three origins. Average over the four tile phases and the mean coverage equals the requested ratio. The squared shade error before normalization is then the squared nominal color error plus `S²` times the variance of local coverage. Reuse those measured variances and switch fractions when trying new inks.

| Allowed inks | Recipe at the surface | Shade error | RGB jump |
| --- | --- | ---: | ---: |
| All 32 | 1 part `#AD6170` and 3 parts `#CC7143` | 0.913 | 5.08 |
| Four oranges | 1 part `#AA3344` and 3 parts `#CC7143` | 0.477 | 5.60 |

The first recipe borrows a mauve from the landscape. Restricting the paint to the orange ramp also meets a half-dot budget. [Search rows](search.tsv) count each feasible recipe and origin. The separate [phase comparison](phase.py) was developed after these shots and applies to the 50% checker only. It assumes one rigid board. A single shift can miss other objects moving across it. Step uses `floor(delta + 0.5)` per axis. Vote holds on a tie. No lighting, antialiasing, exposure or temporal history changes the source paint.

[Draw the indexed scene](draw.py) with `python -B -S studies/palette-motion/draw.py --write`. The main [checker](check.py) verifies palette entries, decoded pixels, the stationary overlay, projection matches, numerical tables and the SVG. Append `--show phase.svg` or a table name after `--show` to inspect generated text.
