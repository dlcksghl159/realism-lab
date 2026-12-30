# Count what gets through

[Back to the moth](README.md) · [First plan](plan.md) · [Address test](address.md)

## Check a capture

1. Choose one patch where the three surfaces overlap. Save the support of the rear artwork **before** screening. Keep that set of pixel or multisample addresses throughout this pose. An already hidden sample belongs in the denominator.
2. Record the front, middle and rear pass decisions separately at those addresses, before one surface can reject another through depth. Freeze view, sample locations, texture derivatives, transforms, draw inputs, random seeds and animation time. Preserve the same intended depth order, splitting the area if it changes. Check the actual resolved owners against the predictions below.
3. Repeat on a small feature, one pixel into the pan, at a different distance and after a viewport origin change. For antialiasing, count before resolving, then inspect the actual displayed colors and history separately.

From this directory the [counter](masks.py) accepts three equal-length sequences of zeros and ones. Here each group of four is a row.

```python
from masks import Patch

front = [0, 0, 1, 1] * 4
middle = [0] * 8 + [1] * 8
rear = [int(f != m) for f, m in zip(front, middle)]
p = Patch.from_layers(front, middle, rear)
print(p.solos, p.pairs)   # (8, 8, 8) (4, 4, 4)
print(p.owners)           # (8, 4, 0, 4) from front to backing
```

For binary masks F, M, R the visible rear count is the sum of (1−F)(1−M)R. This predicts the contribution under ordinary nearest-survivor depth rules. With separate translucent layers, the desired weight for the same pixel is (1−αF)(1−αM)αR. When alphas vary, average **that product at each address**. A product of three image averages discards spatial relationships. Deliberately aligned holes, refraction and replacement draws require their own target.

## Why pair checks can all pass

Set f = 2F − 1, m = 2M − 1 and r = 2R − 1. Expanding the binary expression gives a useful bookkeeping identity for the half-opacity test. Angle brackets mean an average over the same samples.

```text
rear share − 1/8 = (⟨−f − m + r⟩ + ⟨fm − fr − mr⟩ + ⟨fmr⟩) / 8
```

The three terms measure single, pair and triple contributions to the **signed** discrepancy. Perfect individual and pair counts force the first two terms to zero. The third can still reach either extreme. On a cropped image any of the terms can contribute. Cancellation is possible.

In [the raw table](observations.tsv) the three digits after n are the votes in front-to-rear order. Only n001 counts toward the rear. n000 sees the backing. In [the summary](results.tsv) `one_pp`, `two_pp` and `three_pp` are the mean absolute sizes of those three terms in percentage points. They need not add to the overall mean absolute error `mae_pp`. `jump_pp` is the largest absolute difference between consecutive shares. Each pose has equal weight.

## Registration and crop size

On the regular patch the votes are

```text
F = floor(x/2) mod 2
M = floor(y/2) mod 2
R = (floor((x+u)/p) + floor((y+v)/p)) mod 2
```

At p = 2 and zero offset, R is the exclusive OR of F and M. Moving it by two pixels in one direction inverts every rear vote. With p = 3, moving six pixels horizontally preserves R and M but flips F. Moving six vertically preserves R and F but flips M. On the periodic 12 × 12 patch those translations distribute each half of R equally among the four front/middle states.

Small details break this argument. In an aligned 4 × 4 crop the two sheets leave a single 2 × 2 opening. For p = 3, an adjacent pair stays in one stripe of the checker at two of three offsets per axis. In both axes that happens 4/9 of the time. The entire opening then takes the same vote. At p = 2 the corresponding fraction is 1/4. When the crop cuts the opening, two open columns can be three pixels apart, which always flips the p = 3 vote.

| Crop | Mean absolute error A | Mean absolute error B |
| --- | ---: | ---: |
| 4 × 4, aligned | 3.125 | 5.556 |
| 4 × 4, all origins | 3.125 | 3.125 |
| 8 × 8, all origins | 3.125 | 0.781 |
| 12 × 12, all origins | 3.125 | 0.000 |

[Crop measurements](crops.tsv) in percentage points. Each aligned row covers 144 relative offsets. Each all-origins row crosses these with 144 crop starts. The patterns repeat, so these counts describe a finite enumeration.

## The camera can change the failure

The [projection](geometry.py) uses a centered 240 × 160 frame and focal length 240 pixels. The camera looks along +Z from (k/2, 0, 0). Relative to the drawing center, a texel location (a,b) sits at (a cos θ, b, depth + a sin θ). For each pixel center intersect the ray with that plane, add (84,48) to the local coordinates and floor. Each opaque texel of the drawing contributes to the support regardless of its ink color.

At zero yaw, a depth of 240 gives one screen pixel per texel. Every integer shift matches the sprite. At 360 the scale becomes 2/3. At 480 the one-texel control samples alternate texels in both axes. Its rear mask alone is all off or all on, producing **12 empty poses of 24**. This time a solo test catches the cause.

| Depth | Negative tilt A / B | Straight A / B | Positive tilt A / B |
| ---: | ---: | ---: | ---: |
| 240 | 0.320 / 0.125 | 6.299 / 0.086 | 0.223 / 0.104 |
| 360 | 0.110 / 0.452 | 0.130 / 6.343 | 0.199 / 0.511 |
| 480 | 0.305 / 0.297 | 0.176 / 1.590 | 0.243 / 0.367 |
| 720 | 1.679 / 0.323 | 6.275 / 0.286 | 1.225 / 0.444 |

Mean absolute error, percentage points. Each tilt uses cos θ = 4/5 and sin θ = ±3/5. The overlay grids stay fixed in screen space. These data describe one cutout under point sampling. Test filtering, mip selection, temporal history and camera jitter in the intended renderer.

[The verifier](check.py) checks each file against a fresh run, the analytic patch counts, a separate product of one-dimensional crop sums, projection bounds and exact rational ray tests at 63 locations in each of 351 camera poses. The two illustrations are rebuilt from the sample decisions.
